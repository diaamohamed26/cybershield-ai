import api from "./api";

const intelligenceService = {
  ask: async (question) => {
    const response = await api.post("/intelligence/ask", { question });
    return response.data;
  },

  getKnowledge: async () => {
    const response = await api.get("/intelligence/knowledge");
    return response.data;
  },

  ingest: async () => {
    const response = await api.post("/intelligence/ingest", {});
    return response.data;
  },
};

export default intelligenceService;
