import api from './api';

export const dashboardService = {
  async getSummary(filter = 'all', startDate = null, endDate = null) {
    let url = `/dashboard/summary/?filter=${filter}`;
    if (startDate && endDate) {
      url += `&start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`;
    }
    const res = await api.get(url);
    return res.data;
  },

  async getAnalytics() {
    const res = await api.get('/dashboard/analytics/');
    return res.data;
  }
};
