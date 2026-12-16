import api from "./api";

const eventService = {
  getEvents: async (params = {}) => {
    const response = await api.get("/events", { params });
    return response.data;
  },

  getEvent: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  },

  createEvent: async (payload) => {
    const response = await api.post("/events", payload);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/events/${id}/status`, { status });
    return response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },
};

export default eventService;
