import api from './api';

export const appointmentService = {
  async bookTestDrive(data) {
    const res = await api.post('/appointments/', data);
    return res.data;
  },

  async getAppointments() {
    const res = await api.get('/appointments/');
    return res.data;
  },

  async updateAppointmentStatus(id, data) {
    const res = await api.patch(`/appointments/${id}/`, data);
    return res.data;
  }
};
