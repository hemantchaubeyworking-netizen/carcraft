import api from './api';

export const vehicleService = {
  async getVehicles(params = {}) {
    const res = await api.get('/vehicles/', { params });
    return res.data;
  },

  async getVehicleById(id) {
    const res = await api.get(`/vehicles/${id}/`);
    return res.data;
  },

  async createVehicle(data) {
    const res = await api.post('/vehicles/', data);
    return res.data;
  },

  async updateVehicle(id, data) {
    const res = await api.put(`/vehicles/${id}/`, data);
    return res.data;
  },

  async deleteVehicle(id) {
    const res = await api.delete(`/vehicles/${id}/`);
    return res.data;
  },

  async addVehicleColor(vehicleId, colorData) {
    const res = await api.post(`/vehicles/${vehicleId}/colors/`, colorData);
    return res.data;
  },

  async deleteVehicleColor(colorId) {
    const res = await api.delete(`/vehicles/colors/${colorId}/`);
    return res.data;
  },

  async addVehicleImage(vehicleId, imageData) {
    const res = await api.post(`/vehicles/${vehicleId}/images/`, imageData);
    return res.data;
  },

  async deleteVehicleImage(imageId) {
    const res = await api.delete(`/vehicles/images/${imageId}/`);
    return res.data;
  }
};
