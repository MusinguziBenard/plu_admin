// src/api/api.ts — SAME AS BEFORE
import axios from 'axios';

const API = axios.create({
  baseURL: 'https://plu-backend-neon.onrender.com/api/posts',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (phone: string, password: string) =>
    axios.post('https://plu-backend-neon.onrender.com/api/auth/login', { phone, password }),
};

export const postAPI = {
  getFeed: () => API.get('/feed'),
  getPending: () => API.get('/admin/pending'),
  create: (data: any) => API.post('/create', data),
  approve: (id: string) => API.post(`/approve/${id}`),
  delete: (id: string) => API.delete(`/admin/delete/${id}`),
};
