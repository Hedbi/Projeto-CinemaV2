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

const initialGenero = { nome: '' };
const initialFilme = {
  titulo: '',
  sinopse: '',
  classificacaoEtaria: '',
  duracaoMinutos: '',
  elenco: '',
  generoId: '',
  dataInicioExibicao: '',
  dataFinalExibicao: '',
};

export default class FilmesPage extends Component {
  state = {
    generos: [],
    filmes: [],
    generoForm: initialGenero,
    filmeForm: initialFilme,
    editingGeneroId: null,
    editingFilmeId: null,
    message: '',
    error: '',
  };

  componentDidMount() {
    this.loadData();
  }

  loadData = async () => {
    try {
      const [generos, filmes] = await Promise.all([api.listGeneros(), api.listFilmes()]);
      this.setState({ generos, filmes, error: '' });
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  toLocalDateTime = (value) => {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  };

  handleGeneroSubmit = async () => {
    const { editingGeneroId, generoForm } = this.state;
    this.setState({ error: '', message: '' });

    try {
      if (editingGeneroId) {
        await api.updateGenero(editingGeneroId, generoForm);
      } else {
        await api.createGenero(generoForm);
      }

      this.setState({
        generoForm: initialGenero,
        editingGeneroId: null,
        message: editingGeneroId ? 'Gênero atualizado com sucesso.' : 'Gênero criado com sucesso.',
      });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  handleFilmeSubmit = async () => {
    const { editingFilmeId, filmeForm } = this.state;
    this.setState({ error: '', message: '' });

    const payload = {
      ...filmeForm,
      duracaoMinutos: Number(filmeForm.duracaoMinutos),
      generoId: Number(filmeForm.generoId),
      dataInicioExibicao: filmeForm.dataInicioExibicao || undefined,
      dataFinalExibicao: filmeForm.dataFinalExibicao || undefined,
      sinopse: filmeForm.sinopse || undefined,
      elenco: filmeForm.elenco || undefined,
    };

    try {
      if (editingFilmeId) {
        await api.updateFilme(editingFilmeId, payload);
      } else {
        await api.createFilme(payload);
      }

      this.setState({
        filmeForm: initialFilme,
        editingFilmeId: null,
        message: editingFilmeId ? 'Filme atualizado com sucesso.' : 'Filme cadastrado com sucesso.',
      });
      await this.loadData();
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  startEditGenero = (genero) => {
    this.setState({
      editingGeneroId: genero.id,
      generoForm: { nome: genero.nome },
      error: '',
      message: 'Editando gênero selecionado.',
    });
  };

  cancelEditGenero = () => {
    this.setState({ editingGeneroId: null, generoForm: initialGenero });
  };

  handleDeleteGenero = (id) => {
    Alert.alert('Remover gênero', 'Deseja remover este gênero?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteGenero(id);
            if (this.state.editingGeneroId === id) {
              this.cancelEditGenero();
            }
            this.setState({ message: 'Gênero removido com sucesso.', error: '' });
            await this.loadData();
          } catch (error) {
            this.setState({ error: error.message });
          }
        },
      },
    ]);
  };

  startEditFilme = (filme) => {
    this.setState({
      editingFilmeId: filme.id,
      filmeForm: {
        titulo: filme.titulo ?? '',
        sinopse: filme.sinopse ?? '',
        classificacaoEtaria: filme.classificacaoEtaria ?? '',
        duracaoMinutos: String(filme.duracaoMinutos ?? ''),
        elenco: filme.elenco ?? '',
        generoId: String(filme.generoId ?? ''),
        dataInicioExibicao: this.toLocalDateTime(filme.dataInicioExibicao),
        dataFinalExibicao: this.toLocalDateTime(filme.dataFinalExibicao),
      },
      error: '',
      message: 'Editando filme selecionado.',
    });
  };

  cancelEditFilme = () => {
    this.setState({ editingFilmeId: null, filmeForm: initialFilme });
  };

  handleDeleteFilme = (id) => {
    Alert.alert('Remover filme', 'Deseja remover este filme?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteFilme(id);
            if (this.state.editingFilmeId === id) {
              this.cancelEditFilme();
            }
            this.setState({ message: 'Filme removido com sucesso.', error: '' });
            await this.loadData();
          } catch (error) {
            this.setState({ error: error.message });
          }
        },
      },
    ]);
  };

  renderGeneroItem(genero) {
    return (
      <View key={genero.id} style={styles.listItem}>
        <Text style={styles.listTitle}>{genero.nome}</Text>
        <View style={styles.actionRow}>
          <Pressable style={styles.secondaryButton} onPress={() => this.startEditGenero(genero)}>
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteGenero(genero.id)}>
            <Text style={styles.dangerButtonText}>Remover</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  renderFilmeItem(filme) {
    return (
      <View key={filme.id} style={styles.listItem}>
        <View style={styles.listTextBlock}>
          <Text style={styles.listTitle}>{filme.titulo}</Text>
          <Text style={styles.listSubtitle}>{filme.genero?.nome || '-'}</Text>
          <Text style={styles.listSubtitle}>{filme.duracaoMinutos} min</Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable style={styles.secondaryButton} onPress={() => this.startEditFilme(filme)}>
            <Text style={styles.secondaryButtonText}>Editar</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={() => this.handleDeleteFilme(filme.id)}>
            <Text style={styles.dangerButtonText}>Remover</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  render() {
    const {
      generos,
      filmes,
      generoForm,
      filmeForm,
      editingGeneroId,
      editingFilmeId,
      message,
      error,
    } = this.state;

    return (
      <View style={styles.page}>
        <Text style={styles.title}>Filmes e Gêneros</Text>
        <FormMessage message={message} type="success" />
        <FormMessage message={error} type="error" />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{editingGeneroId ? 'Editar gênero' : 'Novo gênero'}</Text>
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor="#7c8aa0"
              value={generoForm.nome}
              onChangeText={(nome) => this.setState({ generoForm: { nome } })}
            />
            <View style={styles.actionRow}>
              <Pressable style={styles.primaryButton} onPress={this.handleGeneroSubmit}>
                <Text style={styles.primaryButtonText}>
                  {editingGeneroId ? 'Atualizar gênero' : 'Salvar gênero'}
                </Text>
              </Pressable>
              {editingGeneroId ? (
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditGenero}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Gêneros cadastrados</Text>
          {generos.map((genero) => this.renderGeneroItem(genero))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{editingFilmeId ? 'Editar filme' : 'Novo filme'}</Text>
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Título"
              placeholderTextColor="#7c8aa0"
              value={filmeForm.titulo}
              onChangeText={(titulo) => this.setState({ filmeForm: { ...filmeForm, titulo } })}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Sinopse"
              placeholderTextColor="#7c8aa0"
              multiline
              value={filmeForm.sinopse}
              onChangeText={(sinopse) => this.setState({ filmeForm: { ...filmeForm, sinopse } })}
            />
            <TextInput
              style={styles.input}
              placeholder="Classificação etária"
              placeholderTextColor="#7c8aa0"
              value={filmeForm.classificacaoEtaria}
              onChangeText={(classificacaoEtaria) =>
                this.setState({ filmeForm: { ...filmeForm, classificacaoEtaria } })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Duração em minutos"
              placeholderTextColor="#7c8aa0"
              keyboardType="numeric"
              value={filmeForm.duracaoMinutos}
              onChangeText={(duracaoMinutos) =>
                this.setState({ filmeForm: { ...filmeForm, duracaoMinutos } })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Elenco"
              placeholderTextColor="#7c8aa0"
              value={filmeForm.elenco}
              onChangeText={(elenco) => this.setState({ filmeForm: { ...filmeForm, elenco } })}
            />
            <View style={styles.pickerWrap}>
              <Text style={styles.fieldLabel}>Gênero</Text>
              <Picker
                selectedValue={filmeForm.generoId}
                onValueChange={(generoId) => this.setState({ filmeForm: { ...filmeForm, generoId } })}
                style={styles.picker}
                dropdownIconColor="#e2e8f0"
              >
                <Picker.Item label="Selecione" value="" />
                {generos.map((genero) => (
                  <Picker.Item key={genero.id} label={genero.nome} value={String(genero.id)} />
                ))}
              </Picker>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Início da exibição (YYYY-MM-DDTHH:mm)"
              placeholderTextColor="#7c8aa0"
              value={filmeForm.dataInicioExibicao}
              onChangeText={(dataInicioExibicao) =>
                this.setState({ filmeForm: { ...filmeForm, dataInicioExibicao } })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Fim da exibição (YYYY-MM-DDTHH:mm)"
              placeholderTextColor="#7c8aa0"
              value={filmeForm.dataFinalExibicao}
              onChangeText={(dataFinalExibicao) =>
                this.setState({ filmeForm: { ...filmeForm, dataFinalExibicao } })
              }
            />

            <View style={styles.actionRow}>
              <Pressable style={styles.primaryButton} onPress={this.handleFilmeSubmit}>
                <Text style={styles.primaryButtonText}>
                  {editingFilmeId ? 'Atualizar filme' : 'Salvar filme'}
                </Text>
              </Pressable>
              {editingFilmeId ? (
                <Pressable style={styles.secondaryButton} onPress={this.cancelEditFilme}>
                  <Text style={styles.secondaryButtonText}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Filmes cadastrados</Text>
          {filmes.map((filme) => this.renderFilmeItem(filme))}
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
  sectionTitle: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 6,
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
  textArea: {
    minHeight: 92,
    textAlignVertical: 'top',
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
