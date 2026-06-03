import React, { Component } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import DashboardPage from './DashboardPage';
import FilmesPage from './FilmesPage';
import SalasPage from './SalasPage';
import SessoesPage from './SessoesPage';

const adminTabs = [
  { key: 'painel', label: 'Painel' },
  { key: 'filmes', label: 'Filmes' },
  { key: 'salas', label: 'Salas' },
  { key: 'sessoes', label: 'Sessões' },
];

export default class AdminHubPage extends Component {
  state = {
    activeTab: 'painel',
  };

  renderActivePage() {
    const { activeTab } = this.state;

    if (activeTab === 'filmes') {
      return <FilmesPage />;
    }

    if (activeTab === 'salas') {
      return <SalasPage />;
    }

    if (activeTab === 'sessoes') {
      return <SessoesPage />;
    }

    return <DashboardPage />;
  }

  render() {
    const { user, onLogout } = this.props;

    return (
      <View style={styles.page}>
        <View style={styles.adminBar}>
          <View>
            <Text style={styles.adminTitle}>Área Administrativa</Text>
            <Text style={styles.adminSubtitle}>{user?.profile?.name || 'ADMIN'}</Text>
          </View>
          <Pressable style={styles.logoutButton} onPress={onLogout}>
            <Text style={styles.logoutText}>Sair</Text>
          </Pressable>
        </View>

        <View style={styles.tabs}>
          {adminTabs.map((tab) => {
            const active = this.state.activeTab === tab.key;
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
          {this.renderActivePage()}
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    gap: 12,
  },
  adminBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#0c1726',
  },
  adminTitle: {
    color: '#f7fafc',
    fontSize: 22,
    fontWeight: '800',
  },
  adminSubtitle: {
    marginTop: 4,
    color: '#9fb2c9',
    fontSize: 13,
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
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 12,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#17263a',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  tabButtonActive: {
    backgroundColor: '#d97706',
  },
  tabText: {
    color: '#dbeafe',
    fontWeight: '800',
  },
  tabTextActive: {
    color: '#fff7ed',
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
});