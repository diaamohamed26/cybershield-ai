import api from "./api";

const incidentService = {
  getIncidents: async (params = {}) => {
    const response = await api.get("/incidents", { params });
    return response.data;
  },

  getIncident: async (id) => {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },

  createIncident: async (payload) => {
    const response = await api.post("/incidents", payload);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/incidents/${id}/status`, {
      status,
    });
    return response.data;
  },

  deleteIncident: async (id) => {
    const response = await api.delete(`/incidents/${id}`);
    return response.data;
  },
};

export default incidentService;
