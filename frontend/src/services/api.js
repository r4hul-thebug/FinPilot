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

export async function analyzePortfolio(payload) {
  const response = await api.post("/portfolio/analyze", payload);
  return response.data;
}

export async function fetchNetWorthProjection(payload) {
  const response = await api.post("/networth/projection", payload);
  return response.data;
}

export async function fetchLifeEventAdvice(payload) {
  const response = await api.post("/life-event/advice", payload);
  return response.data;
}

export async function fetchChatHistory(userId) {
  const response = await api.get(`/chat/history/${userId}`);
  return response.data;
}

export async function sendAdvisorMessage(payload) {
  const response = await api.post("/chat/advisor", payload);
  return response.data;
}

export default api;
