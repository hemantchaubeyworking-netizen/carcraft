import api from './api';

export const partService = {
  async getParts(params = {}) {
    const res = await api.get('/parts/', { params });
    return res.data;
  },

  async getPartById(id) {
    const res = await api.get(`/parts/${id}/`);
    return res.data;
  },

  async createPart(data) {
    const res = await api.post('/parts/', data);
    return res.data;
  },

  async updatePart(id, data) {
    const res = await api.put(`/parts/${id}/`, data);
    return res.data;
  },

  async deletePart(id) {
    const res = await api.delete(`/parts/${id}/`);
    return res.data;
  }
};
