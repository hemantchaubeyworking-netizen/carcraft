import api from './api';

export const authService = {
  async register(data) {
    const res = await api.post('/auth/register/', data);
    if (res.data.tokens?.access) {
      localStorage.setItem('carcraft_token', res.data.tokens.access);
      localStorage.setItem('carcraft_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async login(email, password) {
    const res = await api.post('/auth/login/', { email, password });
    if (res.data.tokens?.access) {
      localStorage.setItem('carcraft_token', res.data.tokens.access);
      localStorage.setItem('carcraft_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  logout() {
    localStorage.removeItem('carcraft_token');
    localStorage.removeItem('carcraft_user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('carcraft_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  async getProfile() {
    const res = await api.get('/auth/profile/');
    localStorage.setItem('carcraft_user', JSON.stringify(res.data));
    return res.data;
  },

  async updateProfile(data) {
    const res = await api.put('/auth/profile/', data);
    localStorage.setItem('carcraft_user', JSON.stringify(res.data));
    return res.data;
  },

  async getCustomers(search = '') {
    const res = await api.get(`/auth/customers/${search ? `?search=${encodeURIComponent(search)}` : ''}`);
    return res.data;
  }
};
