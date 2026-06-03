import React, { Component } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { api } from '../api';
import FormMessage from '../components/FormMessage';

export default class DashboardPage extends Component {
  state = {
    stats: { filmes: 0, salas: 0, sessoes: 0, ingressos: 0 },
    error: '',
  };

  componentDidMount() {
    this.loadStats();
  }

  loadStats = async () => {
    try {
      const [filmes, salas, sessoes, ingressos] = await Promise.all([
        api.listFilmes(),
        api.listSalas(),
        api.listSessoes(),
        api.listIngressos(),
      ]);

      this.setState({
        stats: {
          filmes: filmes.length,
          salas: salas.length,
          sessoes: sessoes.length,
          ingressos: ingressos.length,
        },
        error: '',
      });
    } catch (error) {
      this.setState({
        stats: { filmes: 0, salas: 0, sessoes: 0, ingressos: 0 },
        error: error.message,
      });
    }
  };

  renderCard(title, value, accentStyle) {
    return (
      <View style={[styles.card, accentStyle]}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardValue}>{value}</Text>
      </View>
    );
  }

  render() {
    const { stats, error } = this.state;

    return (
      <View style={styles.page}>
        <Text style={styles.title}>Painel</Text>
        <FormMessage message={error} type="error" />

        <View style={styles.grid}>
          {this.renderCard('Filmes', stats.filmes, styles.cardBlue)}
          {this.renderCard('Salas', stats.salas, styles.cardCyan)}
          {this.renderCard('Sessões', stats.sessoes, styles.cardAmber)}
          {this.renderCard('Ingressos', stats.ingressos, styles.cardGreen)}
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
    marginBottom: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '48%',
    minWidth: 140,
    backgroundColor: '#132238',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardTitle: {
    color: '#cbd5e1',
    fontSize: 14,
    marginBottom: 10,
    fontWeight: '700',
  },
  cardValue: {
    color: '#f8fafc',
    fontSize: 34,
    fontWeight: '900',
  },
  cardBlue: {
    backgroundColor: '#1e293b',
  },
  cardCyan: {
    backgroundColor: '#123447',
  },
  cardAmber: {
    backgroundColor: '#3b2f12',
  },
  cardGreen: {
    backgroundColor: '#12352c',
  },
});
