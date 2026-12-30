import { create } from "zustand";
import { api, setAuthToken } from "../api/client.js";

const savedToken = localStorage.getItem("token");
let savedUser = null;
try {
  savedUser = JSON.parse(localStorage.getItem("user") || "null");
} catch {
  localStorage.removeItem("user");
}
setAuthToken(savedToken);

const authenticate = async (endpoint, payload, set) => {
  set({ loading: true, error: "" });
  try {
    const { data } = await api.post(endpoint, payload);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setAuthToken(data.token);
    set({ token: data.token, user: data.user, error: "" });
    return true;
  } catch (error) {
    set({ error: error.response?.data?.message || "Authentication failed" });
    return false;
  } finally {
    set({ loading: false });
  }
};

export const useAuthStore = create((set) => ({
  token: savedToken,
  user: savedToken ? savedUser : null,
  loading: false,
  error: "",
  login: async (payload) => authenticate("/auth/login", payload, set),
  signup: async (payload) => authenticate("/auth/signup", payload, set),
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthToken(null);
    set({ token: null, user: null, error: "" });
  }
}));
