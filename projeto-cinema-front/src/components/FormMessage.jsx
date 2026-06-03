import React, { Component } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default class FormMessage extends Component {
  render() {
    const { message, type = 'info' } = this.props;

    if (!message) {
      return null;
    }

    const toneStyle =
      type === 'error' ? styles.error : type === 'success' ? styles.success : styles.info;

    return (
      <View style={[styles.container, toneStyle]}>
        <Text style={styles.text}>{message}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 12,
  },
  text: {
    color: '#f8fafc',
    fontWeight: '700',
  },
  success: {
    backgroundColor: '#0f766e',
  },
  error: {
    backgroundColor: '#991b1b',
  },
  info: {
    backgroundColor: '#334155',
  },
});
