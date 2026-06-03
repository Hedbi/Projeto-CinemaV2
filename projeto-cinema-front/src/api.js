const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://192.168.0.122:3000';

let authToken = null;

export class ApiClient {
  setAuthToken(token) {
    authToken = token || null;
  }

  buildUrl(path) {
    return `${API_BASE_URL}${path}`;
  }

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(this.buildUrl(path), {
      headers,
      ...options,
    });

    if (!response.ok) {
      let message = `Erro ${response.status}`;

      try {
        const payload = await response.json();
        if (typeof payload.message === 'string') {
          message = payload.message;
        }
        if (Array.isArray(payload.message)) {
          message = payload.message.join(', ');
        }
        if (!payload.message && payload.error) {
          message = payload.error;
        }
      } catch {
        // Mantém a mensagem genérica quando a resposta não é JSON.
      }

      throw new Error(message);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  listGeneros() {
    return this.request('/generos');
  }

  createGenero(data) {
    return this.request('/generos', { method: 'POST', body: JSON.stringify(data) });
  }

  updateGenero(id, data) {
    return this.request(`/generos/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteGenero(id) {
    return this.request(`/generos/${id}`, { method: 'DELETE' });
  }

  listFilmes() {
    return this.request('/filmes');
  }

  createFilme(data) {
    return this.request('/filmes', { method: 'POST', body: JSON.stringify(data) });
  }

  updateFilme(id, data) {
    return this.request(`/filmes/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteFilme(id) {
    return this.request(`/filmes/${id}`, { method: 'DELETE' });
  }

  listSalas() {
    return this.request('/salas');
  }

  createSala(data) {
    return this.request('/salas', { method: 'POST', body: JSON.stringify(data) });
  }

  updateSala(id, data) {
    return this.request(`/salas/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteSala(id) {
    return this.request(`/salas/${id}`, { method: 'DELETE' });
  }

  listSessoes() {
    return this.request('/sessoes');
  }

  createSessao(data) {
    return this.request('/sessoes', { method: 'POST', body: JSON.stringify(data) });
  }

  updateSessao(id, data) {
    return this.request(`/sessoes/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteSessao(id) {
    return this.request(`/sessoes/${id}`, { method: 'DELETE' });
  }

  listIngressos() {
    return this.request('/ingressos');
  }

  createIngresso(data) {
    return this.request('/ingressos', { method: 'POST', body: JSON.stringify(data) });
  }

  updateIngresso(id, data) {
    return this.request(`/ingressos/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteIngresso(id) {
    return this.request(`/ingressos/${id}`, { method: 'DELETE' });
  }

  listLanchesCombos() {
    return this.request('/lanches-combos');
  }

  createLancheCombo(data) {
    return this.request('/lanches-combos', { method: 'POST', body: JSON.stringify(data) });
  }

  updateLancheCombo(id, data) {
    return this.request(`/lanches-combos/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  deleteLancheCombo(id) {
    return this.request(`/lanches-combos/${id}`, { method: 'DELETE' });
  }

  listPedidos() {
    return this.request('/pedidos');
  }

  createPedido(data) {
    return this.request('/pedidos', { method: 'POST', body: JSON.stringify(data) });
  }

  login(data) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  }

  register(data) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  }

  forgotPassword(data) {
    return this.request('/auth/forgot-password', { method: 'POST', body: JSON.stringify(data) });
  }

  resetPassword(data) {
    return this.request('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) });
  }

  me() {
    return this.request('/auth/me');
  }
}

export const api = new ApiClient();
