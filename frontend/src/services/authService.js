
import api from "./api";

const authService = {
  // LOGIN
  login: async (credentials) => {
    const response = await api.post("/auth/login", {
      email: credentials.email,
      password: credentials.password,
    });

    return response.data;
  },

  // REGISTER
  register: async (userData) => {
    const response = await api.post("/auth/register", {
      name: userData.name,
      email: userData.email,
      password: userData.password,
    });

    return response.data;
  },

  // REFRESH ACCESS TOKEN
  refresh: async () => {
    const response = await api.post("/auth/refresh", {});
    return response.data;
  },

  // GET CURRENT USER
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // LOGOUT
  logout: async () => {
    const response = await api.post("/auth/logout", {});
    return response.data;
  },
};

export default authService;
