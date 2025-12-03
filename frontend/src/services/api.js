import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  if (userInfo?.token) {
    config.headers.Authorization = `Bearer ${userInfo.token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => API.post("/api/auth/login", data),
  register: (data) => API.post("/api/auth/register", data),
  logout: () => API.post("/api/auth/logout"),
  getMe: () => API.get("/api/auth/me"),
};

export const userAPI = {
  getUsers: (search) =>
    API.get(`/api/users${search ? `?search=${search}` : ""}`),
  getUserById: (id) => API.get(`/api/users/${id}`),
  updateProfile: (data) => API.put("/api/users/profile", data),
};

export const chatAPI = {
  createChat: (userId) => API.post("/api/chats", { userId }),
  getChats: () => API.get("/api/chats"),
  createGroup: (data) => API.post("/api/chats/group", data),
};

export const messageAPI = {
  getMessages: (chatId) => API.get(`/api/messages/${chatId}`),
  sendMessage: (data) => API.post("/api/messages", data),
  uploadMedia: (formData) =>
    API.post("/api/messages/media", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  shareLocation: (data) => API.post("/api/messages/location", data),
};

export default API;
