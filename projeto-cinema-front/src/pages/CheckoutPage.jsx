import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { api } from '../api';
import FormMessage from '../components/FormMessage';

const initialTicketForm = {
  sessaoId: '',
  tipo: 'INTEIRA',
};

const initialSnackForm = {
  nome: '',
  descricao: '',
  preco: '',
  itensDescricao: '',
};

const snackSeeds = [
  {
    nome: 'Pipoca',
    descricao: 'Pipoca grande amanteigada',
    preco: 18.9,
    itensDescricao: 'Pipoca salgada grande',
  },
  {
    nome: 'Refrigerante',
    descricao: 'Refrigerante 700ml gelado',
    preco: 12.5,
    itensDescricao: 'Refrigerante 700ml',
  },
];

export default class CheckoutPage extends Component {
  state = {
    sessoes: [],
    ingressos: [],
    lanchesCombos: [],
    ticketForm: initialTicketForm,
    editingIngressoId: null,
    ingressoEditForm: initialTicketForm,
    snackForm: initialSnackForm,
    editingSnackId: null,
    carrinho: [],
    message: '',
    error: '',
  };

  componentDidMount() {
    this.initPage();
  }

  initPage = async () => {
    try {
      const [sessoes, ingressos, lanchesCombos] = await Promise.all([
        api.listSessoes(),
        api.listIngressos(),
        api.listLanchesCombos(),
      ]);

      this.setState({ sessoes, ingressos, lanchesCombos, error: '' });

      if (lanchesCombos.length === 0) {
        for (const item of snackSeeds) {
          await api.createLancheCombo(item);
        }

        await this.loadData();
      }
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  loadData = async () => {
    const [sessoes, ingressos, lanchesCombos] = await Promise.all([
      api.listSessoes(),
      api.listIngressos(),
      api.listLanchesCombos(),
    ]);

    this.setState({ sessoes, ingressos, lanchesCombos });
  };

  getSessaoOptions() {
    return [...this.state.sessoes].sort(
      (a, b) => new Date(a.horarioInicio).getTime() - new Date(b.horarioInicio).getTime(),
    );
  }

  getSelectedSessao() {
    const { ticketForm } = this.state;
    return this.getSessaoOptions().find((sessao) => String(sessao.id) === String(ticketForm.sessaoId));
  }

  getCarrinhoDetalhado() {
    const { carrinho, lanchesCombos } = this.state;

    return carrinho
      .map((item) => {
        const combo = lanchesCombos.find((lanche) => lanche.id === item.lancheComboId);
        if (!combo) {
          return null;
        }

        return {
          ...item,
          combo,
          subtotal: Number(combo.preco) * item.quantidade,
        };
      })
      .filter(Boolean);
  }

  addToCart = (lancheComboId) => {
    this.setState((currentState) => {
      const existing = currentState.carrinho.find((item) => item.lancheComboId === lancheComboId);

      if (existing) {
        return {
          carrinho: currentState.carrinho.map((item) =>
            item.lancheComboId === lancheComboId
              ? { ...item, quantidade: item.quantidade + 1 }
              : item,
          ),
        };
      }

      return { carrinho: [...currentState.carrinho, { lancheComboId, quantidade: 1 }] };
    });
  };

  changeCartQuantity = (lancheComboId, quantidade) => {
    this.setState((currentState) => {
      if (quantidade <= 0) {
        return { carrinho: currentState.carrinho.filter((item) => item.lancheComboId !== lancheComboId) };
      }

      return {
        carrinho: currentState.carrinho.map((item) =>
          item.lancheComboId === lancheComboId ? { ...item, quantidade } : item,
        ),
      };
    });
  };

  handleSnackSubmit = async () => {
    const { snackForm, editingSnackId } = this.state;
    this.setState({ message: '', error: '' });

    try {
      const payload = {
        nome: snackForm.nome,
        descricao: snackForm.descricao,
        preco: Number(snackForm.preco),
        itensDescricao: snackForm.itensDescricao || undefined,
      };

      if (editingSnackId) {
        await api.updateLancheCombo(editingSnackId, payload);
      } else {
        await api.createLancheCombo(payload);
      }

      this.setState({
        snackForm: initialSnackForm,
        editingSnackId: null,
        message: editingSnackId
          ? 'Item da loja atualizado com sucesso.'
          : 'Item da loja cadastrado com sucesso.',
      });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  startEditSnack = (combo) => {
    this.setState({
      editingSnackId: combo.id,
      snackForm: {
        nome: combo.nome ?? '',
        descricao: combo.descricao ?? '',
        preco: String(combo.preco ?? ''),
        itensDescricao: combo.itensDescricao ?? '',
      },
      error: '',
      message: 'Editando item da loja selecionado.',
    });
  };

  cancelEditSnack = () => {
    this.setState({ editingSnackId: null, snackForm: initialSnackForm });
  };

  handleDeleteSnack = (id) => {
    Alert.alert('Remover item', 'Deseja remover este item da loja?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteLancheCombo(id);
            if (this.state.editingSnackId === id) {
              this.cancelEditSnack();
            }
            this.setState((currentState) => ({
              carrinho: currentState.carrinho.filter((item) => item.lancheComboId !== id),
              message: 'Item da loja removido com sucesso.',
              error: '',
            }));
            await this.loadData();
          } catch (error) {
            this.setState({ error: error.message });
          }
        },
      },
    ]);
  };

  handleSubmit = async () => {
    const { ticketForm, carrinho } = this.state;
    this.setState({ message: '', error: '' });

    if (!ticketForm.sessaoId) {
      this.setState({ error: 'Selecione uma sessão.' });
      return;
    }

    try {
      const carrinhoDetalhado = this.getCarrinhoDetalhado();

      const ingresso = await api.createIngresso({
        sessaoId: Number(ticketForm.sessaoId),
        tipo: ticketForm.tipo,
      });

      const pedido = await api.createPedido({
        ingressoIds: [ingresso.id],
        ...(carrinhoDetalhado.length > 0
          ? {
              lanches: carrinhoDetalhado.map((item) => ({
                lancheComboId: item.lancheComboId,
                quantidade: item.quantidade,
              })),
            }
          : {}),
      });

      this.setState({
        ticketForm: initialTicketForm,
        carrinho: [],
        message: `Pedido realizado com sucesso. Total: R$ ${Number(pedido.valorTotal).toFixed(2)}`,
      });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  startEditIngresso = (ingresso) => {
    this.setState({
      editingIngressoId: ingresso.id,
      ingressoEditForm: {
        sessaoId: String(ingresso.sessaoId),
        tipo: ingresso.tipo,
      },
      error: '',
      message: `Editando ingresso #${ingresso.id}.`,
    });
  };

  cancelEditIngresso = () => {
    this.setState({ editingIngressoId: null, ingressoEditForm: initialTicketForm });
  };

  handleUpdateIngresso = async () => {
    const { editingIngressoId, ingressoEditForm } = this.state;
    if (!editingIngressoId) {
      return;
    }

    this.setState({ error: '', message: '' });

    try {
      await api.updateIngresso(editingIngressoId, {
        sessaoId: Number(ingressoEditForm.sessaoId),
        tipo: ingressoEditForm.tipo,
      });
      this.cancelEditIngresso();
      this.setState({ message: 'Ingresso atualizado com sucesso.' });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  handleDeleteIngresso = (id) => {
    Alert.alert('Remover ingresso', 'Deseja remover este ingresso?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteIngresso(id);
            if (this.state.editingIngressoId === id) {
              this.cancelEditIngresso();
            }
            this.setState({ message: 'Ingresso removido com sucesso.', error: '' });
            await this.loadData();
          } catch (error) {
            this.setState({ error: error.message });
          }
        },
      },
    ]);
  };

  renderSnackItem(combo) {
    return (
      <View key={combo.id} style={styles.snackItem}>
        <View style={styles.listTextBlock}>
          <Text style={styles.listTitle}>{combo.nome}</Text>
          <Text style={styles.listSubtitle}>{combo.descricao}</Text>
          <Text style={styles.listSubtitle}>{combo.itensDescricao || 'Item da loja'}</Text>
        </View>

        <View style={styles.snackActions}>
          <Text style={styles.price}>R$ {Number(combo.preco).toFixed(2)}</Text>
          <Pressable style={styles.secondaryButton} onPress={() => this.startEditSnack(combo)}>
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteSnack(combo.id)}>
            <Text style={styles.dangerButtonText}>Remover</Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={() => this.addToCart(combo.id)}>
            <Text style={styles.primaryButtonText}>Adicionar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  renderCartItem(item) {
    return (
      <View key={item.lancheComboId} style={styles.cartItem}>
        <Text style={styles.listTitle}>{item.combo.nome}</Text>
        <View style={styles.quantityRow}>
          <Pressable style={styles.secondaryButton} onPress={() => this.changeCartQuantity(item.lancheComboId, item.quantidade - 1)}>
            <Text style={styles.secondaryButtonText}>-</Text>
          </Pressable>
          <Text style={styles.quantity}>{item.quantidade}</Text>
          <Pressable style={styles.secondaryButton} onPress={() => this.changeCartQuantity(item.lancheComboId, item.quantidade + 1)}>
            <Text style={styles.secondaryButtonText}>+</Text>
          </Pressable>
        </View>
        <Text style={styles.price}>R$ {item.subtotal.toFixed(2)}</Text>
      </View>
    );
  }

  renderIngressoItem(ingresso) {
    return (
      <View key={ingresso.id} style={styles.listItem}>
        <View style={styles.listTextBlock}>
          <Text style={styles.listTitle}>
            #{ingresso.id} - {ingresso.tipo}
          </Text>
          <Text style={styles.listSubtitle}>
            {ingresso.sessao?.filme?.titulo || 'Sessão'} - R$ {Number(ingresso.valorPago).toFixed(2)}
          </Text>
        </View>
        <View style={styles.actionRow}>
          <Pressable style={styles.secondaryButton} onPress={() => this.startEditIngresso(ingresso)}>
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteIngresso(ingresso.id)}>
            <Text style={styles.dangerButtonText}>Remover</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  render() {
    const {
      ingressos,
      lanchesCombos,
      ticketForm,
      editingIngressoId,
      ingressoEditForm,
      snackForm,
      editingSnackId,
      message,
      error,
    } = this.state;

    const sessaoOptions = this.getSessaoOptions();
    const selectedSessao = this.getSelectedSessao();
    const carrinhoDetalhado = this.getCarrinhoDetalhado();
    const totalIngressos = selectedSessao
      ? Number(selectedSessao.valorIngresso) * (ticketForm.tipo === 'MEIA' ? 0.5 : 1)
      : 0;
    const totalLanches = carrinhoDetalhado.reduce((acc, item) => acc + item.subtotal, 0);
    const totalPedido = totalIngressos + totalLanches;

    return (
      <View style={styles.page}>
        <Text style={styles.title}>Venda e Lanches</Text>
        <FormMessage message={message} type="success" />
        <FormMessage message={error} type="error" />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Novo ingresso</Text>
          <View style={styles.form}>
            <View style={styles.pickerWrap}>
              <Text style={styles.fieldLabel}>Sessão</Text>
              <Picker
                selectedValue={ticketForm.sessaoId}
                onValueChange={(sessaoId) => this.setState({ ticketForm: { ...ticketForm, sessaoId } })}
                style={styles.picker}
                dropdownIconColor="#e2e8f0"
              >
                <Picker.Item label="Selecione" value="" />
                {sessaoOptions.map((sessao) => (
                  <Picker.Item
                    key={sessao.id}
                    label={`${sessao.filme?.titulo} - Sala ${sessao.sala?.numero} - ${new Date(sessao.horarioInicio).toLocaleString('pt-BR')}`}
                    value={String(sessao.id)}
                  />
                ))}
              </Picker>
            </View>

            <View style={styles.pickerWrap}>
              <Text style={styles.fieldLabel}>Tipo</Text>
              <Picker
                selectedValue={ticketForm.tipo}
                onValueChange={(tipo) => this.setState({ ticketForm: { ...ticketForm, tipo } })}
                style={styles.picker}
                dropdownIconColor="#e2e8f0"
              >
                <Picker.Item label="Inteira" value="INTEIRA" />
                <Picker.Item label="Meia" value="MEIA" />
              </Picker>
            </View>

            <View style={styles.checkoutBox}>
              <Text style={styles.checkoutLabel}>Resumo da compra</Text>
              <Text style={styles.checkoutValue}>Ingresso: R$ {totalIngressos.toFixed(2)}</Text>
              <Text style={styles.checkoutValue}>Lanches: R$ {totalLanches.toFixed(2)}</Text>
              <Text style={styles.checkoutTotal}>Total: R$ {totalPedido.toFixed(2)}</Text>
            </View>

            <Pressable style={styles.primaryButton} onPress={this.handleSubmit}>
              <Text style={styles.primaryButtonText}>Finalizar compra</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Loja de lanches</Text>
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor="#7c8aa0"
              value={snackForm.nome}
              onChangeText={(nome) => this.setState({ snackForm: { ...snackForm, nome } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Descrição"
              placeholderTextColor="#7c8aa0"
              value={snackForm.descricao}
              onChangeText={(descricao) => this.setState({ snackForm: { ...snackForm, descricao } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Preço"
              placeholderTextColor="#7c8aa0"
              keyboardType="numeric"
              value={snackForm.preco}
              onChangeText={(preco) => this.setState({ snackForm: { ...snackForm, preco } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Itens descrição"
              placeholderTextColor="#7c8aa0"
              value={snackForm.itensDescricao}
              onChangeText={(itensDescricao) =>
                this.setState({ snackForm: { ...snackForm, itensDescricao } })
              }
            />

            <View style={styles.actionRow}>
              <Pressable style={styles.primaryButton} onPress={this.handleSnackSubmit}>
                <Text style={styles.primaryButtonText}>
                  {editingSnackId ? 'Atualizar item' : 'Cadastrar item'}
                </Text>
              </Pressable>
              {editingSnackId ? (
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditSnack}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          {lanchesCombos.map((combo) => this.renderSnackItem(combo))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Carrinho de lanches</Text>
          {carrinhoDetalhado.map((item) => this.renderCartItem(item))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ingressos vendidos</Text>
          {editingIngressoId ? (
            <View style={styles.form}>
              <View style={styles.pickerWrap}>
                <Text style={styles.fieldLabel}>Sessão</Text>
                <Picker
                  selectedValue={ingressoEditForm.sessaoId}
                  onValueChange={(sessaoId) =>
                    this.setState({ ingressoEditForm: { ...ingressoEditForm, sessaoId } })
                  }
                  style={styles.picker}
                  dropdownIconColor="#e2e8f0"
                >
                  <Picker.Item label="Selecione" value="" />
                  {sessaoOptions.map((sessao) => (
                    <Picker.Item
                      key={sessao.id}
                      label={`${sessao.filme?.titulo} - Sala ${sessao.sala?.numero} - ${new Date(sessao.horarioInicio).toLocaleString('pt-BR')}`}
                      value={String(sessao.id)}
                    />
                  ))}
                </Picker>
              </View>
              <View style={styles.pickerWrap}>
                <Text style={styles.fieldLabel}>Tipo</Text>
                <Picker
                  selectedValue={ingressoEditForm.tipo}
                  onValueChange={(tipo) =>
                    this.setState({ ingressoEditForm: { ...ingressoEditForm, tipo } })
                  }
                  style={styles.picker}
                  dropdownIconColor="#e2e8f0"
                >
                  <Picker.Item label="Inteira" value="INTEIRA" />
                  <Picker.Item label="Meia" value="MEIA" />
                </Picker>
              </View>
              <View style={styles.actionRow}>
                <Pressable style={styles.primaryButton} onPress={this.handleUpdateIngresso}>
                  <Text style={styles.primaryButtonText}>Salvar edição</Text>
                </Pressable>
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditIngresso}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {ingressos.map((ingresso) => this.renderIngressoItem(ingresso))}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  page: {
    gap: 12,
  },
  title: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#132238',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 12,
  },
  cardTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
  },
  form: {
    gap: 10,
  },
  input: {
    backgroundColor: '#0b1726',
    color: '#f8fafc',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  pickerWrap: {
    backgroundColor: '#0b1726',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fieldLabel: {
    color: '#cbd5e1',
    marginHorizontal: 14,
    marginTop: 10,
    fontWeight: '700',
  },
  picker: {
    color: '#f8fafc',
    backgroundColor: '#0b1726',
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#d97706',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#fff7ed',
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: '#223047',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: '#d9e4f0',
    fontWeight: '800',
  },
  dangerButton: {
    backgroundColor: '#7f1d1d',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dangerButtonText: {
    color: '#fee2e2',
    fontWeight: '800',
  },
  checkoutBox: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  checkoutLabel: {
    color: '#f8fafc',
    fontWeight: '800',
  },
  checkoutValue: {
    color: '#cbd5e1',
  },
  checkoutTotal: {
    color: '#f8fafc',
    fontWeight: '900',
    marginTop: 2,
  },
  snackItem: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  snackActions: {
    gap: 10,
  },
  listItem: {
    backgroundColor: '#0b1726',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  listTextBlock: {
    gap: 4,
  },
  listTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '800',
  },
  listSubtitle: {
    color: '#cbd5e1',
  },
  price: {
    color: '#f8fafc',
    fontWeight: '800',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quantity: {
    color: '#f8fafc',
    fontWeight: '900',
    minWidth: 24,
    textAlign: 'center',
  },
});
