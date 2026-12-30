import api from './api';

export const serviceService = {
  async getServices() {
    const res = await api.get('/services/');
    return res.data;
  },

  async getServiceById(id) {
    const res = await api.get(`/services/${id}/`);
    return res.data;
  },

  async createService(data) {
    const res = await api.post('/services/', data);
    return res.data;
  },

  async updateService(id, data) {
    const res = await api.put(`/services/${id}/`, data);
    return res.data;
  },

  async deleteService(id) {
    const res = await api.delete(`/services/${id}/`);
    return res.data;
  },

  async createBooking(data) {
    const res = await api.post('/services/bookings/', data);
    return res.data;
  },

  async getBookings() {
    const res = await api.get('/services/bookings/');
    return res.data;
  },

  async updateBookingStatus(id, data) {
    const res = await api.patch(`/services/bookings/${id}/`, data);
    return res.data;
  }
};
