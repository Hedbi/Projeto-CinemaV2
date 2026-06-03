import React, { Component } from 'react';
import { SafeAreaView, StatusBar, View, Text, Pressable, StyleSheet } from 'react-native';
import AuthPage from './src/pages/AuthPage';
import AdminHubPage from './src/pages/AdminHubPage';
import CustomerHubPage from './src/pages/CustomerHubPage';
import { api } from './src/api';
import { tokenStore } from './src/services/tokenStore';

const AUTH_TOKEN_KEY = 'cinema_v3_auth_token';

export default class App extends Component {
  state = {
    booting: true,
    user: null,
  };

  async componentDidMount() {
    try {
      const token = await tokenStore.getItemAsync(AUTH_TOKEN_KEY);

      if (token) {
        api.setAuthToken(token);

        try {
          const user = await api.me();
          this.setState({ user, booting: false });
          return;
        } catch {
          await tokenStore.deleteItemAsync(AUTH_TOKEN_KEY);
          api.setAuthToken(null);
        }
      }
    } catch {
      // Falls back to auth screen.
    }

    this.setState({ booting: false });
  }

  handleAuthenticated = async ({ accessToken, user }) => {
    api.setAuthToken(accessToken);
    await tokenStore.setItemAsync(AUTH_TOKEN_KEY, accessToken);
    this.setState({ user });
  };

  handleLogout = async () => {
    api.setAuthToken(null);
    await tokenStore.deleteItemAsync(AUTH_TOKEN_KEY);
    this.setState({ user: null });
  };

  render() {
    const { booting, user } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Cinema V3</Text>
            <Text style={styles.subtitle}>Login, catálogo, compra e comprovante</Text>
          </View>
          {user ? (
            <Pressable style={styles.logoutButton} onPress={this.handleLogout}>
              <Text style={styles.logoutText}>Sair</Text>
            </Pressable>
          ) : null}
        </View>

        {booting ? (
          <View style={styles.loadingWrap}>
            <Text style={styles.loadingText}>Carregando...</Text>
          </View>
        ) : user?.profile?.name === 'ADMIN' || user?.profile?.name === 'OPERADOR' ? (
          <AdminHubPage user={user} onLogout={this.handleLogout} />
        ) : user ? (
          <CustomerHubPage user={user} onLogout={this.handleLogout} />
        ) : (
          <AuthPage onAuthenticated={this.handleAuthenticated} />
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111f',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#0c1726',
  },
  title: {
    color: '#f7fafc',
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 4,
    color: '#9fb2c9',
    fontSize: 13,
    maxWidth: 280,
  },
  logoutButton: {
    backgroundColor: '#223047',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  logoutText: {
    color: '#f8fafc',
    fontWeight: '800',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#f8fafc',
    fontWeight: '700',
  },
});