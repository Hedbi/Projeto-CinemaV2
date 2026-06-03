import React, { Component } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { api } from '../api';
import FormMessage from '../components/FormMessage';

const initialForm = {
  email: '',
  password: '',
  name: '',
  resetToken: '',
  newPassword: '',
};

export default class AuthPage extends Component {
  state = {
    mode: 'login',
    form: initialForm,
    message: '',
    error: '',
    resetTokenFromServer: '',
  };

  handleMockLogin = async () => {
    const mock = { name: 'Dev Test', email: 'test@local.dev', password: 'password123' };
    this.setState({ error: '', message: '' });

    try {
      const res = await api.register(mock);
      await this.props.onAuthenticated(res);
    } catch (err) {
      try {
        const res = await api.login({ email: mock.email, password: mock.password });
        await this.props.onAuthenticated(res);
      } catch (e) {
        this.setState({ error: e.message || 'Falha no login de teste' });
      }
    }
  };

  setField = (field, value) => {
    this.setState((currentState) => ({
      form: { ...currentState.form, [field]: value },
    }));
  };

  submit = async () => {
    const { mode, form } = this.state;
    this.setState({ error: '', message: '' });

    try {
      if (mode === 'login') {
        const response = await api.login({ email: form.email, password: form.password });
        await this.props.onAuthenticated(response);
        return;
      }

      if (mode === 'register') {
        const response = await api.register({
          email: form.email,
          password: form.password,
          name: form.name,
        });
        await this.props.onAuthenticated(response);
        return;
      }

      if (mode === 'forgot') {
        const response = await api.forgotPassword({ email: form.email });
        this.setState({
          message: response.message,
          resetTokenFromServer: response.resetToken || '',
        });
        return;
      }

      if (mode === 'reset') {
        await api.resetPassword({
          email: form.email,
          resetToken: form.resetToken,
          newPassword: form.newPassword,
        });

        this.setState({
          message: 'Senha redefinida. Agora faça login.',
          mode: 'login',
          form: { ...initialForm, email: form.email },
          resetTokenFromServer: '',
        });
      }
    } catch (error) {
      this.setState({ error: error.message });
    }
  };

  render() {
    const { mode, form, message, error, resetTokenFromServer } = this.state;

    return (
      <View style={styles.page}>
        <Text style={styles.heading}>Acesso do Cliente</Text>
        <FormMessage message={message} type="success" />
        <FormMessage message={error} type="error" />

        <View style={styles.card}>
          {mode !== 'forgot' ? (
            <TextInput
              style={styles.input}
              placeholder="Nome"
              placeholderTextColor="#7c8aa0"
              value={form.name}
              onChangeText={(value) => this.setField('name', value)}
            />
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#7c8aa0"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.email}
            onChangeText={(value) => this.setField('email', value)}
          />

          {mode !== 'forgot' ? (
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#7c8aa0"
              secureTextEntry
              value={form.password}
              onChangeText={(value) => this.setField('password', value)}
            />
          ) : null}

          {mode === 'reset' ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Token de recuperação"
                placeholderTextColor="#7c8aa0"
                value={form.resetToken}
                onChangeText={(value) => this.setField('resetToken', value)}
              />
              <TextInput
                style={styles.input}
                placeholder="Nova senha"
                placeholderTextColor="#7c8aa0"
                secureTextEntry
                value={form.newPassword}
                onChangeText={(value) => this.setField('newPassword', value)}
              />
            </>
          ) : null}

          {mode === 'forgot' && resetTokenFromServer ? (
            <View style={styles.tokenBox}>
              <Text style={styles.tokenLabel}>Token de teste</Text>
              <Text style={styles.tokenValue}>{resetTokenFromServer}</Text>
            </View>
          ) : null}

          <Pressable style={styles.primaryButton} onPress={this.submit}>
            <Text style={styles.primaryButtonText}>
              {mode === 'login'
                ? 'Entrar'
                : mode === 'register'
                  ? 'Registrar'
                  : mode === 'forgot'
                    ? 'Gerar token'
                    : 'Redefinir senha'}
            </Text>
          </Pressable>

          <Pressable style={[styles.primaryButton, { marginTop: 8, backgroundColor: '#223047' }]} onPress={this.handleMockLogin}>
            <Text style={[styles.primaryButtonText, { color: '#93c5fd' }]}>Login de Teste</Text>
          </Pressable>

          <View style={styles.switchRow}>
            <Pressable onPress={() => this.setState({ mode: 'login', error: '', message: '' })}>
              <Text style={styles.switchText}>Login</Text>
            </Pressable>
            <Pressable onPress={() => this.setState({ mode: 'register', error: '', message: '' })}>
              <Text style={styles.switchText}>Registrar</Text>
            </Pressable>
            <Pressable onPress={() => this.setState({ mode: 'forgot', error: '', message: '' })}>
              <Text style={styles.switchText}>Recuperar senha</Text>
            </Pressable>
            <Pressable onPress={() => this.setState({ mode: 'reset', error: '', message: '' })}>
              <Text style={styles.switchText}>Redefinir senha</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  heading: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#132238',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  input: {
    backgroundColor: '#0b1726',
    color: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  primaryButton: {
    backgroundColor: '#d97706',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#fff7ed',
    fontWeight: '800',
  },
  switchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  switchText: {
    color: '#93c5fd',
    fontWeight: '700',
  },
  tokenBox: {
    backgroundColor: '#0b1726',
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  tokenLabel: {
    color: '#cbd5e1',
    fontWeight: '700',
  },
  tokenValue: {
    color: '#f8fafc',
    fontWeight: '800',
  },
});