import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
});

export async function onboardUser(payload) {
  const response = await api.post("/onboarding", payload);
  return response.data;
}

export async function fetchDashboard(userId) {
  const response = await api.get(`/dashboard/${userId}`);
  return response.data;
}

export async function recalculatePlan(payload) {
  const response = await api.post("/recalculate", payload);
  return response.data;
}

export async function fetchRecommendations(userId) {
  const response = await api.get(`/recommendations/${userId}`);
  return response.data;
}

export default api;
