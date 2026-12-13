// src/api/api.ts — Neon backend (no Cloudinary)
import axios from 'axios';

export const BASE_URL = 'https://plu-backend-neon.onrender.com';

const API = axios.create({
<<<<<<< HEAD
  baseURL: `${BASE_URL}/api`,
=======
  baseURL: 'https://plu-backend-neon.onrender.com/api/posts',
>>>>>>> ac3a0413b1049a9526c946ccd6526d9a3afb99f2
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (phone: string, password: string) =>
<<<<<<< HEAD
    API.post('/auth/login', { phone, password }),
};

export const postAPI = {
  getFeed: () => API.get('/posts/feed'),
  getPending: () => API.get('/posts/admin/pending'),
  create: (data: {
    title: string;
    description?: string;
    media_url: string;
    media_type?: string;
    category: string;
  }) => API.post('/posts/create', data),
  approve: (id: string) => API.post(`/posts/approve/${id}`),
  delete: (id: string) => API.delete(`/posts/admin/delete/${id}`),
  update: (id: string, data: {
    title?: string;
    description?: string;
    media_url?: string;
    category?: string;
  }) => API.patch(`/posts/update/${id}`, data),
};

/** Upload image to Neon Object Storage. Returns key (store in DB) + temporary signed url. */
export const uploadAPI = {
  media: async (file: File): Promise<{ key: string; url: string; expiresIn: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await API.post('/upload/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  /** Resolve a storage key (or legacy Cloudinary URL) to a displayable URL. */
  signedUrl: async (keyOrUrl: string): Promise<string> => {
    // Already a full URL (legacy Cloudinary or previously signed)
    if (keyOrUrl.startsWith('http://') || keyOrUrl.startsWith('https://')) {
      return keyOrUrl;
    }
    const res = await API.get('/upload/signed-url', {
      params: { key: keyOrUrl, expires: 3600 },
    });
    return res.data.url as string;
  },
=======
    axios.post('https://plu-backend-neon.onrender.com/api/auth/login', { phone, password }),
};

export const postAPI = {
  getFeed: () => API.get('/feed'),
  getPending: () => API.get('/admin/pending'),
  create: (data: any) => API.post('/create', data),
  approve: (id: string) => API.post(`/approve/${id}`),
  delete: (id: string) => API.delete(`/admin/delete/${id}`),
>>>>>>> ac3a0413b1049a9526c946ccd6526d9a3afb99f2
};
