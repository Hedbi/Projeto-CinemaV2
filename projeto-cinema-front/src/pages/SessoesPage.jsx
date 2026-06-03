import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { api } from '../api';
import FormMessage from '../components/FormMessage';
import DateTimeField from '../components/DateTimeField';
import { confirmDestructiveAction } from '../utils/confirmDestructiveAction';

const initialForm = {
  filmeId: '',
  salaId: '',
  horarioInicio: '',
  valorIngresso: '',
};

export default class SessoesPage extends Component {
  state = {
    filmes: [],
    salas: [],
    sessoes: [],
    form: initialForm,
    editingSessaoId: null,
    message: '',
    error: '',
  };

  componentDidMount() {
    this.loadData();
  }

  loadData = async () => {
    try {
      const [filmes, salas, sessoes] = await Promise.all([
        api.listFilmes(),
        api.listSalas(),
        api.listSessoes(),
      ]);

      this.setState({ filmes, salas, sessoes, error: '' });
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  toLocalDateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  }

  handleSubmit = async () => {
    const { form, editingSessaoId } = this.state;
    this.setState({ error: '', message: '' });

    try {
      const payload = {
        filmeId: Number(form.filmeId),
        salaId: Number(form.salaId),
        horarioInicio: new Date(form.horarioInicio).toISOString(),
        valorIngresso: Number(form.valorIngresso),
      };

      if (editingSessaoId) {
        await api.updateSessao(editingSessaoId, payload);
      } else {
        await api.createSessao(payload);
      }

      this.setState({
        form: initialForm,
        editingSessaoId: null,
        message: editingSessaoId ? 'Sessão atualizada com sucesso.' : 'Sessão cadastrada com sucesso.',
      });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  startEditSessao = (sessao) => {
    this.setState({
      editingSessaoId: sessao.id,
      form: {
        filmeId: String(sessao.filmeId),
        salaId: String(sessao.salaId),
        horarioInicio: this.toLocalDateTime(sessao.horarioInicio),
        valorIngresso: String(sessao.valorIngresso),
      },
      error: '',
      message: 'Editando sessão selecionada.',
    });
  };

  cancelEditSessao = () => {
    this.setState({ editingSessaoId: null, form: initialForm });
  };

  handleDeleteSessao = (id) => {
    this.confirmAndDeleteSessao(id);
  };

  confirmAndDeleteSessao = async (id) => {
    const confirmed = await confirmDestructiveAction(
      'Remover sessão',
      'Deseja remover esta sessão?',
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.deleteSessao(id);
      if (this.state.editingSessaoId === id) {
        this.cancelEditSessao();
      }
      this.setState({ message: 'Sessão removida com sucesso.', error: '' });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  renderSessaoItem(sessao) {
    return (
      <View key={sessao.id} style={styles.listItem}>
        <View style={styles.listTextBlock}>
          <Text style={styles.listTitle}>{sessao.filme?.titulo || 'Filme não informado'}</Text>
          <Text style={styles.listSubtitle}>
            Sala {sessao.sala?.numero || '-'} | {new Date(sessao.horarioInicio).toLocaleString('pt-BR')}
          </Text>
          <Text style={styles.listSubtitle}>R$ {Number(sessao.valorIngresso).toFixed(2)}</Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable style={styles.secondaryButton} onPress={() => this.startEditSessao(sessao)}>
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteSessao(sessao.id)}>
            <Text style={styles.dangerButtonText}>Remover</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  render() {
    const { filmes, salas, sessoes, form, editingSessaoId, message, error } = this.state;

    return (
      <View style={styles.page}>
        <Text style={styles.title}>Cadastro e Listagem de Sessões</Text>
        <FormMessage message={message} type="success" />
        <FormMessage message={error} type="error" />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{editingSessaoId ? 'Editar sessão' : 'Nova sessão'}</Text>
          <View style={styles.form}>
            <View style={styles.pickerWrap}>
              <Text style={styles.fieldLabel}>Filme</Text>
              <Picker
                selectedValue={form.filmeId}
                onValueChange={(filmeId) => this.setState({ form: { ...form, filmeId } })}
                style={styles.picker}
                dropdownIconColor="#e2e8f0"
              >
                <Picker.Item label="Selecione" value="" />
                {filmes.map((filme) => (
                  <Picker.Item key={filme.id} label={filme.titulo} value={String(filme.id)} />
                ))}
              </Picker>
            </View>

            <View style={styles.pickerWrap}>
              <Text style={styles.fieldLabel}>Sala</Text>
              <Picker
                selectedValue={form.salaId}
                onValueChange={(salaId) => this.setState({ form: { ...form, salaId } })}
                style={styles.picker}
                dropdownIconColor="#e2e8f0"
              >
                <Picker.Item label="Selecione" value="" />
                {salas.map((sala) => (
                  <Picker.Item
                    key={sala.id}
                    label={`Sala ${sala.numero} (${sala.capacidade} lugares)`}
                    value={String(sala.id)}
                  />
                ))}
              </Picker>
            </View>

            <DateTimeField
              label="Data e hora"
              value={form.horarioInicio}
              onChange={(horarioInicio) => this.setState({ form: { ...form, horarioInicio } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Valor do ingresso"
              placeholderTextColor="#7c8aa0"
              keyboardType="numeric"
              value={form.valorIngresso}
              onChangeText={(valorIngresso) => this.setState({ form: { ...form, valorIngresso } })}
            />

            <View style={styles.actionRow}>
              <Pressable style={styles.primaryButton} onPress={this.handleSubmit}>
                <Text style={styles.primaryButtonText}>
                  {editingSessaoId ? 'Atualizar sessão' : 'Salvar sessão'}
                </Text>
              </Pressable>
              {editingSessaoId ? (
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditSessao}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sessões cadastradas</Text>
          {sessoes.map((sessao) => this.renderSessaoItem(sessao))}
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
  fieldLabel: {
    color: '#cbd5e1',
    marginBottom: 6,
    fontWeight: '700',
  },
  pickerWrap: {
    backgroundColor: '#0b1726',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  picker: {
    color: '#f8fafc',
    backgroundColor: '#0b1726',
    height: 38,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#0b1726',
    color: '#f8fafc',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    fontSize: 14,
    minHeight: 38,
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
});
