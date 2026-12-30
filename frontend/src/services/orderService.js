import api from './api';

export const orderService = {
  async createOrder(data) {
    const res = await api.post('/orders/', data);
    return res.data;
  },

  async getOrders() {
    const res = await api.get('/orders/');
    return res.data;
  },

  async getOrderById(id) {
    const res = await api.get(`/orders/${id}/`);
    return res.data;
  },

  async updateOrderStatus(id, data) {
    const res = await api.patch(`/orders/${id}/`, data);
    return res.data;
  }
};
