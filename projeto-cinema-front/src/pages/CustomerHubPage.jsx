import React, { Component } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { api } from '../api';
import FormMessage from '../components/FormMessage';
import { localStore } from '../services/localStore';

const fallbackFilms = [
  { id: 'mock-1', titulo: 'Minions 1', duracaoMinutos: 91, genero: { nome: 'Animação' } },
  { id: 'mock-2', titulo: 'Meu Malvado Favorito 2', duracaoMinutos: 98, genero: { nome: 'Animação' } },
  { id: 'mock-3', titulo: 'Carros 3', duracaoMinutos: 102, genero: { nome: 'Animação' } },
];

const paymentMethods = ['PIX', 'CARTAO', 'DINHEIRO'];

export default class CustomerHubPage extends Component {
  state = {
    activeTab: 'inicio',
    films: [],
    sessions: [],
    snacks: [],
    receipts: [],
    pendingPurchases: [],
    selectedSessionId: '',
    selectedSeat: '',
    selectedTicketType: 'INTEIRA',
    selectedSnackIds: [],
    paymentMethod: 'PIX',
    message: '',
    error: '',
    receipt: null,
    syncStatus: '',
  };

  async componentDidMount() {
    await this.loadData();
    await this.loadLocalWallet();
    await this.syncPendingPurchases();
  }

  loadData = async () => {
    try {
      const [films, sessions, snacks] = await Promise.all([
        api.listFilmes(),
        api.listSessoes(),
        api.listLanchesCombos(),
      ]);

      this.setState({
        films: films.length > 0 ? films : fallbackFilms,
        sessions,
        snacks,
        error: '',
      });

      if (!this.state.selectedSessionId && sessions[0]) {
        this.setState({ selectedSessionId: String(sessions[0].id) });
      }
    } catch (error) {
      this.setState({ films: fallbackFilms, error: error.message });
    }
  };

  loadLocalWallet = async () => {
    const [receipts, pendingPurchases] = await Promise.all([
      localStore.loadReceipts(),
      localStore.loadPendingPurchases(),
    ]);

    this.setState({ receipts, pendingPurchases });
  };

  syncPendingPurchases = async () => {
    const pending = await localStore.loadPendingPurchases();

    if (pending.length === 0) {
      return;
    }

    const remaining = [];

    for (const purchase of pending) {
      try {
        const receipt = await this.executePurchase(purchase.payload, purchase.clientId, true);
        await localStore.addReceipt(receipt);
      } catch {
        remaining.push(purchase);
      }
    }

    await localStore.savePendingPurchases(remaining);
    await this.loadLocalWallet();
  };

  getSelectedSession = () => {
    const { sessions, selectedSessionId } = this.state;
    return sessions.find((session) => String(session.id) === String(selectedSessionId));
  };

  getAvailableSeats = () => {
    const session = this.getSelectedSession();
    if (!session) {
      return [];
    }

    const capacity = Number(session.sala?.capacidade || 20);
    const bookedSeats = this.state.receipts
      .filter((receipt) => String(receipt.sessaoId) === String(session.id))
      .map((receipt) => receipt.assento);

    return Array.from({ length: capacity }, (_, index) => String(index + 1)).filter(
      (seat) => !bookedSeats.includes(seat),
    );
  };

  computeTotals = () => {
    const session = this.getSelectedSession();
    const { selectedTicketType, selectedSnackIds, snacks } = this.state;
    const ticketBase = session ? Number(session.valorIngresso) : 0;
    const ticketTotal = selectedTicketType === 'MEIA' ? ticketBase / 2 : ticketBase;
    const snacksTotal = selectedSnackIds.reduce((sum, snackId) => {
      const snack = snacks.find((item) => String(item.id) === String(snackId));
      return sum + Number(snack?.preco || 0);
    }, 0);

    return { ticketTotal, snacksTotal, orderTotal: ticketTotal + snacksTotal };
  };

  toggleSnack = (snackId) => {
    this.setState((currentState) => {
      const exists = currentState.selectedSnackIds.includes(snackId);
      return {
        selectedSnackIds: exists
          ? currentState.selectedSnackIds.filter((id) => id !== snackId)
          : [...currentState.selectedSnackIds, snackId],
      };
    });
  };

  executePurchase = async (payload, clientId, fromSync = false) => {
    const ingresso = await api.createIngresso({
      sessaoId: Number(payload.sessaoId),
      tipo: payload.ticketType,
    });

    const pedido = await api.createPedido({
      ingressoIds: [ingresso.id],
      ...(payload.snackIds.length > 0
        ? {
            lanches: payload.snackIds.map((snackId) => ({
              lancheComboId: Number(snackId),
              quantidade: 1,
            })),
          }
        : {}),
    });

    return {
      clientId,
      sessaoId: payload.sessaoId,
      sessaoTitulo: payload.sessaoTitulo,
      assento: payload.assento,
      ticketType: payload.ticketType,
      paymentMethod: payload.paymentMethod,
      snackIds: payload.snackIds,
      valorTotal: Number(pedido.valorTotal),
      synced: true,
      createdAt: new Date().toISOString(),
      syncSource: fromSync ? 'sync' : 'online',
      ingressoId: ingresso.id,
      pedidoId: pedido.id,
    };
  };

  handlePurchase = async () => {
    const session = this.getSelectedSession();
    const { selectedSeat, selectedTicketType, selectedSnackIds, paymentMethod } = this.state;

    if (!session) {
      this.setState({ error: 'Selecione uma sessão.' });
      return;
    }

    if (!selectedSeat) {
      this.setState({ error: 'Escolha um assento.' });
      return;
    }

    const payload = {
      sessaoId: session.id,
      sessaoTitulo: session.filme?.titulo || 'Sessão',
      assento: selectedSeat,
      ticketType: selectedTicketType,
      paymentMethod,
      snackIds: selectedSnackIds,
    };

    const clientId = `rcpt-${Date.now()}`;

    try {
      const receipt = await this.executePurchase(payload, clientId);
      await localStore.addReceipt(receipt);
      await this.loadLocalWallet();

      this.setState({
        receipt,
        message: 'Compra realizada com sucesso. Comprovante emitido.',
        error: '',
        selectedSeat: '',
        selectedSnackIds: [],
      });
    } catch (error) {
      const totals = this.computeTotals();
      const offlineReceipt = {
        ...payload,
        clientId,
        valorTotal: totals.orderTotal,
        synced: false,
        createdAt: new Date().toISOString(),
      };

      await localStore.enqueuePendingPurchase({ clientId, payload });
      await localStore.addReceipt(offlineReceipt);
      await this.loadLocalWallet();

      this.setState({
        receipt: offlineReceipt,
        syncStatus: 'Pedido salvo localmente. Sincronizando depois.',
        message: 'Compra salva localmente para sincronização.',
        error: error.message,
      });
    }
  };

  renderReceipt = (receipt) => {
    if (!receipt) {
      return null;
    }

    const snackLabels = (receipt.snackIds || [])
      .map((snackId) => this.state.snacks.find((snack) => String(snack.id) === String(snackId)))
      .filter(Boolean)
      .map((snack) => snack.nome);

    return (
      <View key={receipt.clientId} style={styles.receiptCard}>
        <Text style={styles.receiptTitle}>Comprovante</Text>
        <Text style={styles.receiptText}>Código: {receipt.clientId}</Text>
        <Text style={styles.receiptText}>Sessão: {receipt.sessaoTitulo}</Text>
        <Text style={styles.receiptText}>Assento: {receipt.assento}</Text>
        <Text style={styles.receiptText}>Tipo: {receipt.ticketType}</Text>
        <Text style={styles.receiptText}>Pagamento: {receipt.paymentMethod}</Text>
        <Text style={styles.receiptText}>
          Lanches: {snackLabels.length > 0 ? snackLabels.join(', ') : 'Nenhum'}
        </Text>
        <Text style={styles.receiptTotal}>Total: R$ {Number(receipt.valorTotal).toFixed(2)}</Text>
        <Text style={styles.receiptText}>{receipt.synced ? 'Sincronizado' : 'Pendente de sync'}</Text>
      </View>
    );
  };

  renderSeatGrid = () => {
    const seats = this.getAvailableSeats();

    if (seats.length === 0) {
      return <Text style={styles.helperText}>Sem assentos disponíveis para esta sessão.</Text>;
    }

    return (
      <View style={styles.seatGrid}>
        {seats.map((seat) => {
          const selected = this.state.selectedSeat === seat;
          return (
            <Pressable
              key={seat}
              style={[styles.seatButton, selected && styles.seatButtonActive]}
              onPress={() => this.setState({ selectedSeat: seat })}
            >
              <Text style={[styles.seatText, selected && styles.seatTextActive]}>{seat}</Text>
            </Pressable>
          );
        })}
      </View>
    );
  };

  render() {
    const { activeTab, films, sessions, snacks, receipts, message, error, syncStatus } = this.state;
    const { ticketTotal, snacksTotal, orderTotal } = this.computeTotals();

    return (
      <View style={styles.page}>
        <View style={styles.tabs}>
          {[
            { key: 'inicio', label: 'Início' },
            { key: 'filmes', label: 'Filmes' },
            { key: 'sessoes', label: 'Sessões' },
            { key: 'comprar', label: 'Comprar' },
            { key: 'carteira', label: 'Carteira' },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                style={[styles.tabButton, active && styles.tabButtonActive]}
                onPress={() => this.setState({ activeTab: tab.key })}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FormMessage message={message} type="success" />
          <FormMessage message={error} type="error" />

          {activeTab === 'inicio' ? (
            <View style={styles.heroCard}>
              <Text style={styles.heroTitle}>Bem-vindo ao cinema</Text>
              <Text style={styles.heroText}>
                Teste login, catálogo, compra de ingresso, assento, lanche, comprovante e sync local.
              </Text>
            </View>
          ) : null}

          {activeTab === 'filmes' ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Filmes disponíveis</Text>
              {films.map((film) => (
                <View key={film.id} style={styles.listItem}>
                  <Text style={styles.listTitle}>{film.titulo}</Text>
                  <Text style={styles.listSubtitle}>{film.genero?.nome || 'Animação'}</Text>
                  <Text style={styles.listSubtitle}>{film.duracaoMinutos} min</Text>
                </View>
              ))}
            </View>
          ) : null}

          {activeTab === 'sessoes' ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Sessões disponíveis</Text>
              {sessions.map((session) => (
                <View key={session.id} style={styles.listItem}>
                  <Text style={styles.listTitle}>{session.filme?.titulo}</Text>
                  <Text style={styles.listSubtitle}>
                    Sala {session.sala?.numero} | {new Date(session.horarioInicio).toLocaleString('pt-BR')}
                  </Text>
                  <Text style={styles.listSubtitle}>R$ {Number(session.valorIngresso).toFixed(2)}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {activeTab === 'comprar' ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Compra de ingressos</Text>

              <View style={styles.fieldBox}>
                <Text style={styles.fieldLabel}>Sessão</Text>
                <Picker
                  selectedValue={this.state.selectedSessionId}
                  onValueChange={(value) => this.setState({ selectedSessionId: value, selectedSeat: '' })}
                  style={styles.picker}
                >
                  <Picker.Item label="Selecione" value="" />
                  {sessions.map((session) => (
                    <Picker.Item
                      key={session.id}
                      value={String(session.id)}
                      label={`${session.filme?.titulo} - ${new Date(session.horarioInicio).toLocaleString('pt-BR')}`}
                    />
                  ))}
                </Picker>
              </View>

              <View style={styles.fieldBox}>
                <Text style={styles.fieldLabel}>Tipo de ingresso</Text>
                <Picker
                  selectedValue={this.state.selectedTicketType}
                  onValueChange={(value) => this.setState({ selectedTicketType: value })}
                  style={styles.picker}
                >
                  <Picker.Item label="Inteira" value="INTEIRA" />
                  <Picker.Item label="Meia" value="MEIA" />
                </Picker>
              </View>

              <Text style={styles.fieldLabel}>Assento</Text>
              {this.renderSeatGrid()}

              <Text style={styles.fieldLabel}>Lanches</Text>
              {snacks.map((snack) => {
                const selected = this.state.selectedSnackIds.includes(String(snack.id));
                return (
                  <Pressable
                    key={snack.id}
                    style={[styles.snackRow, selected && styles.snackRowActive]}
                    onPress={() => this.toggleSnack(String(snack.id))}
                  >
                    <Text style={styles.snackName}>{snack.nome}</Text>
                    <Text style={styles.snackPrice}>R$ {Number(snack.preco).toFixed(2)}</Text>
                  </Pressable>
                );
              })}

              <View style={styles.summaryBox}>
                <Text style={styles.summaryTitle}>Resumo</Text>
                <Text style={styles.summaryText}>Ingresso: R$ {ticketTotal.toFixed(2)}</Text>
                <Text style={styles.summaryText}>Lanches: R$ {snacksTotal.toFixed(2)}</Text>
                <Text style={styles.summaryTotal}>Total: R$ {orderTotal.toFixed(2)}</Text>
              </View>

              <View style={styles.fieldBox}>
                <Text style={styles.fieldLabel}>Pagamento</Text>
                <Picker
                  selectedValue={this.state.paymentMethod}
                  onValueChange={(value) => this.setState({ paymentMethod: value })}
                  style={styles.picker}
                >
                  {paymentMethods.map((method) => (
                    <Picker.Item key={method} label={method} value={method} />
                  ))}
                </Picker>
              </View>

              <Pressable style={styles.primaryButton} onPress={this.handlePurchase}>
                <Text style={styles.primaryButtonText}>Efetuar pagamento</Text>
              </Pressable>

              {syncStatus ? <Text style={styles.helperText}>{syncStatus}</Text> : null}
              {this.renderReceipt(this.state.receipt)}
            </View>
          ) : null}

          {activeTab === 'carteira' ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Ingressos salvos localmente</Text>
              {receipts.length > 0 ? receipts.map((receipt) => this.renderReceipt(receipt)) : null}
              {receipts.length === 0 ? <Text style={styles.helperText}>Nenhum comprovante salvo.</Text> : null}
            </View>
          ) : null}
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 14,
  },
  tabButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#132238',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tabButtonActive: {
    backgroundColor: '#d97706',
    borderColor: '#f59e0b',
  },
  tabText: { color: '#d9e4f0', fontWeight: '700' },
  tabTextActive: { color: '#fff7ed' },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 32,
    gap: 12,
  },
  heroCard: {
    backgroundColor: '#132238',
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  heroTitle: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '800',
  },
  heroText: {
    color: '#cbd5e1',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#132238',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
  },
  listItem: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  listTitle: {
    color: '#f8fafc',
    fontWeight: '800',
    fontSize: 16,
  },
  listSubtitle: { color: '#cbd5e1' },
  fieldBox: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  fieldLabel: { color: '#cbd5e1', fontWeight: '700' },
  picker: { color: '#f8fafc', backgroundColor: '#0b1726' },
  seatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  seatButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#223047',
  },
  seatButtonActive: { backgroundColor: '#d97706' },
  seatText: { color: '#f8fafc', fontWeight: '800' },
  seatTextActive: { color: '#fff7ed' },
  snackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#0b1726',
  },
  snackRowActive: { backgroundColor: '#1f3b5b' },
  snackName: { color: '#f8fafc', fontWeight: '700' },
  snackPrice: { color: '#cbd5e1' },
  summaryBox: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  summaryTitle: { color: '#f8fafc', fontWeight: '800' },
  summaryText: { color: '#cbd5e1' },
  summaryTotal: { color: '#f8fafc', fontWeight: '900' },
  primaryButton: {
    backgroundColor: '#d97706',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 12,
  },
  primaryButtonText: { color: '#fff7ed', fontWeight: '800' },
  receiptCard: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  receiptTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '800' },
  receiptText: { color: '#cbd5e1' },
  receiptTotal: { color: '#f8fafc', fontWeight: '900' },
  helperText: { color: '#9fb2c9' },
});