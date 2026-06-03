import React, { Component } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

function formatDisplayValue(value) {
  if (!value) {
    return 'Selecionar data e hora';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Selecionar data e hora';
  }

  return date.toLocaleString('pt-BR');
}

export default class DateTimeField extends Component {
  state = {
    open: false,
  };

  openPicker = () => {
    this.setState({ open: true });
  };

  closePicker = () => {
    this.setState({ open: false });
  };

  handleChange = (event, selectedDate) => {
    if (Platform.OS !== 'ios') {
      this.closePicker();
    }

    if (selectedDate) {
      this.props.onChange(this.toLocalInputValue(selectedDate));
    }
  };

  toLocalInputValue(date) {
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  }

  getPickerValue() {
    const { value } = this.props;
    const date = value ? new Date(value) : new Date();
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }

  render() {
    const { label, placeholder = 'Selecionar data e hora', value } = this.props;
    const { open } = this.state;

    if (Platform.OS === 'web') {
      return (
        <View style={styles.webWrap}>
          {label ? <Text style={styles.label}>{label}</Text> : null}
          <input
            type="datetime-local"
            value={value || ''}
            onChange={(event) => this.props.onChange(event.target.value)}
            placeholder={placeholder}
            style={styles.webInput}
          />
        </View>
      );
    }

    return (
      <View style={styles.nativeWrap}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <Pressable style={styles.nativeButton} onPress={this.openPicker}>
          <Text style={styles.nativeButtonText}>{formatDisplayValue(value)}</Text>
        </Pressable>

        {open ? (
          <DateTimePicker
            value={this.getPickerValue()}
            mode="datetime"
            display="default"
            onChange={this.handleChange}
          />
        ) : null}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  webWrap: {
    gap: 8,
  },
  nativeWrap: {
    gap: 8,
  },
  label: {
    color: '#e2e8f0',
    fontWeight: '700',
  },
  webInput: {
    backgroundColor: '#0b1726',
    color: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    font: 'inherit',
    width: '100%',
    boxSizing: 'border-box',
    height: 38,
    fontSize: 14,
    lineHeight: 18,
  },
  nativeButton: {
    backgroundColor: '#0b1726',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  nativeButtonText: {
    color: '#f8fafc',
    fontWeight: '700',
  },
});