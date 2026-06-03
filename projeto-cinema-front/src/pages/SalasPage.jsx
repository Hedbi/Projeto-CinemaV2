import React, { Component } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import { api } from '../api';
import FormMessage from '../components/FormMessage';
import { confirmDestructiveAction } from '../utils/confirmDestructiveAction';

const initialForm = { numero: '', capacidade: '' };

export default class SalasPage extends Component {
  state = {
    salas: [],
    form: initialForm,
    editingSalaId: null,
    message: '',
    error: '',
  };

  componentDidMount() {
    this.loadSalas();
  }

  loadSalas = async () => {
    try {
      const salas = await api.listSalas();
      this.setState({ salas, error: '' });
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  handleSubmit = async () => {
    const { editingSalaId, form } = this.state;
    this.setState({ error: '', message: '' });

    try {
      const payload = { numero: form.numero, capacidade: Number(form.capacidade) };

      if (editingSalaId) {
        await api.updateSala(editingSalaId, payload);
      } else {
        await api.createSala(payload);
      }

      this.setState({
        form: initialForm,
        editingSalaId: null,
        message: editingSalaId ? 'Sala atualizada com sucesso.' : 'Sala cadastrada com sucesso.',
      });
      await this.loadSalas();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  startEditSala = (sala) => {
    this.setState({
      editingSalaId: sala.id,
      form: { numero: sala.numero, capacidade: String(sala.capacidade) },
      error: '',
      message: 'Editando sala selecionada.',
    });
  };

  cancelEditSala = () => {
    this.setState({ editingSalaId: null, form: initialForm });
  };

  handleDeleteSala = (id) => {
    this.confirmAndDeleteSala(id);
  };

  confirmAndDeleteSala = async (id) => {
    const confirmed = await confirmDestructiveAction('Remover sala', 'Deseja remover esta sala?');

    if (!confirmed) {
      return;
    }

    try {
      await api.deleteSala(id);
      if (this.state.editingSalaId === id) {
        this.cancelEditSala();
      }
      this.setState({ message: 'Sala removida com sucesso.', error: '' });
      await this.loadSalas();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  render() {
    const { salas, form, editingSalaId, message, error } = this.state;

    return (
      <View style={styles.page}>
        <Text style={styles.title}>Cadastro de Salas</Text>
        <FormMessage message={message} type="success" />
        <FormMessage message={error} type="error" />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{editingSalaId ? 'Editar sala' : 'Nova sala'}</Text>
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Número"
              placeholderTextColor="#7c8aa0"
              value={form.numero}
              onChangeText={(numero) => this.setState({ form: { ...form, numero } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Capacidade"
              placeholderTextColor="#7c8aa0"
              keyboardType="numeric"
              value={form.capacidade}
              onChangeText={(capacidade) => this.setState({ form: { ...form, capacidade } })}
            />

            <View style={styles.actionRow}>
              <Pressable style={styles.primaryButton} onPress={this.handleSubmit}>
                <Text style={styles.primaryButtonText}>
                  {editingSalaId ? 'Atualizar sala' : 'Salvar sala'}
                </Text>
              </Pressable>
              {editingSalaId ? (
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditSala}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Salas cadastradas</Text>
          {salas.map((sala) => (
            <View key={sala.id} style={styles.listItem}>
              <View style={styles.listTextBlock}>
                <Text style={styles.listTitle}>Sala {sala.numero}</Text>
                <Text style={styles.listSubtitle}>Capacidade: {sala.capacidade}</Text>
              </View>

              <View style={styles.actionRow}>
                <Pressable style={styles.secondaryButton} onPress={() => this.startEditSala(sala)}>
                  <Text style={styles.secondaryButtonText}>Editar</Text>
                </Pressable>
                <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteSala(sala.id)}>
                  <Text style={styles.dangerButtonText}>Remover</Text>
                </Pressable>
              </View>
            </View>
          ))}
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
