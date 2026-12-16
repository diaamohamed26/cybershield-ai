import api from "./api";

const dashboardService = {
  getSummary: async () => {
    const response = await api.get("/dashboard/summary");
    return response.data;
  },

  getThreatActivity: async () => {
    const response = await api.get("/dashboard/threat-activity");
    return response.data;
  },

  getSeverity: async () => {
    const response = await api.get("/dashboard/severity");
    return response.data;
  },

  getRecentAlerts: async () => {
    const response = await api.get("/dashboard/recent-alerts");
    return response.data;
  },
};

export default dashboardService;
