import { Alert, Platform } from 'react-native';

export function confirmDestructiveAction(title, message) {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Remover', style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}