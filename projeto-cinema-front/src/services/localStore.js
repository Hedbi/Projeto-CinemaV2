import AsyncStorage from '@react-native-async-storage/async-storage';

const RECEIPTS_KEY = 'cinema_v3_receipts';
const PENDING_KEY = 'cinema_v3_pending_purchases';

export class LocalStore {
  async loadReceipts() {
    const raw = await AsyncStorage.getItem(RECEIPTS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  async saveReceipts(receipts) {
    await AsyncStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
  }

  async loadPendingPurchases() {
    const raw = await AsyncStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  async savePendingPurchases(items) {
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(items));
  }

  async addReceipt(receipt) {
    const receipts = await this.loadReceipts();
    receipts.unshift(receipt);
    await this.saveReceipts(receipts);
    return receipts;
  }

  async enqueuePendingPurchase(purchase) {
    const pending = await this.loadPendingPurchases();
    pending.unshift(purchase);
    await this.savePendingPurchases(pending);
    return pending;
  }
}

export const localStore = new LocalStore();