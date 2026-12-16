import api from "./api";

const alertService = {
  getAlerts: async (params = {}) => {
    const response = await api.get("/alerts", { params });
    return response.data;
  },

  getAlert: async (id) => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },

  createAlert: async (payload) => {
    const response = await api.post("/alerts", payload);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/alerts/${id}/status`, { status });
    return response.data;
  },

  deleteAlert: async (id) => {
    const response = await api.delete(`/alerts/${id}`);
    return response.data;
  },
};

export default alertService;
