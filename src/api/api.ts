// src/api/api.ts — PLU admin API client
// - stores access + refresh tokens, silently refreshes on 401 (access token lives 24h)
// - retries idempotent GETs once (Render free instances cold-start and return 502/503/504)
// - normalises errors so pages can just show `errorMessage(err)`
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type {
  Advert, AdvertInput, AdminUser, AppReport, LiveEvent, Pagination, Post, User,
} from '../types';

export const BASE_URL = 'https://plu-backend-neon.onrender.com';

// ---------- session ----------
export const session = {
  token: () => localStorage.getItem('token'),
  refreshToken: () => localStorage.getItem('refreshToken'),
  user: (): User | null => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  },
  save: (token: string, refreshToken: string | undefined, user: User) => {
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
};

/** Hard redirect to login (used from the interceptor, outside React). */
function goToLogin() {
  session.clear();
  if (window.location.pathname !== '/login') window.location.replace('/login');
}

export function errorMessage(err: unknown): string {
  const e = err as AxiosError<{ error?: string; message?: string; details?: string }>;
  if (e?.response) {
    const d = e.response.data;
    const base = d?.error || d?.message || `Request failed (${e.response.status})`;
    return d?.details ? `${base} — ${d.details}` : base;
  }
  if (e?.code === 'ECONNABORTED') return 'The server took too long to respond. Try again.';
  if (e?.message === 'Network Error') return 'Cannot reach the server. Check your connection.';
  return (err as Error)?.message || 'Something went wrong';
}

// ---------- axios instance ----------
const API = axios.create({ baseURL: `${BASE_URL}/api`, timeout: 30000 });

API.interceptors.request.use((config) => {
  const token = session.token();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

type Retriable = InternalAxiosRequestConfig & { _retried?: boolean; _refreshed?: boolean };

// one shared refresh so parallel 401s don't each hit /auth/refresh
let refreshing: Promise<string> | null = null;
async function refreshAccessToken(): Promise<string> {
  const refreshToken = session.refreshToken();
  if (!refreshToken) throw new Error('no refresh token');
  const res = await axios.post(`${BASE_URL}/api/auth/refresh`, { refreshToken }, { timeout: 30000 });
  const { token, refreshToken: next } = res.data;
  localStorage.setItem('token', token);
  if (next) localStorage.setItem('refreshToken', next);
  return token;
}

API.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const config = error.config as Retriable | undefined;
    const status = error.response?.status;
    if (!config) return Promise.reject(error);

    // expired access token -> refresh once, replay the request
    const isAuthCall = config.url?.startsWith('/auth/login') || config.url?.startsWith('/auth/refresh');
    if (status === 401 && !config._refreshed && !isAuthCall) {
      config._refreshed = true;
      try {
        refreshing = refreshing || refreshAccessToken().finally(() => { refreshing = null; });
        const token = await refreshing;
        config.headers.Authorization = `Bearer ${token}`;
        return API(config);
      } catch {
        goToLogin();
        return Promise.reject(error);
      }
    }
    if (status === 403 && (error.response?.data as any)?.code === 'ACCOUNT_SUSPENDED') {
      goToLogin();
      return Promise.reject(error);
    }

    // cold start / transient gateway errors: retry GETs once
    const transient = !error.response || [502, 503, 504].includes(status || 0);
    if (transient && config.method === 'get' && !config._retried) {
      config._retried = true;
      await new Promise((r) => setTimeout(r, 1500));
      return API(config);
    }
    return Promise.reject(error);
  }
);

// ---------- endpoints ----------
export const authAPI = {
  login: (phone: string, password: string) => API.post('/auth/login', { phone, password }),
  logout: () => API.post('/auth/logout').catch(() => undefined),
};

export const postAPI = {
  getFeed: () => API.get<Post[]>('/posts/feed', { params: { limit: 100 } }),
  getPending: () => API.get<Post[]>('/posts/admin/pending'),
  create: (data: {
    title: string; description?: string; media_url: string; media_type?: string; category: string;
  }) => API.post('/posts/create', data),
  approve: (id: string) => API.post(`/posts/approve/${id}`),
  reject: (id: string, reason?: string) => API.post(`/posts/reject/${id}`, { reason }),
  delete: (id: string) => API.delete(`/posts/admin/delete/${id}`),
  update: (id: string, data: {
    title?: string; description?: string; media_url?: string; category?: string;
  }) => API.patch(`/posts/update/${id}`, data),
};

export const advertAPI = {
  list: (page = 1, limit = 50) =>
    API.get<{ adverts: Advert[]; pagination: Pagination }>('/adverts/admin/all', { params: { page, limit } }),
  create: (data: AdvertInput) => API.post<{ advert: Advert }>('/adverts', data),
  update: (id: string, data: Partial<AdvertInput>) => API.patch<{ advert: Advert }>(`/adverts/${id}`, data),
  remove: (id: string) => API.delete(`/adverts/${id}`),
};

export const userAPI = {
  list: (page = 1, role?: string, limit = 50) =>
    API.get<{ users: AdminUser[]; pagination: Pagination }>('/user/all', {
      params: { page, limit, ...(role ? { role } : {}) },
    }),
  setRole: (id: string, role: 'user' | 'admin') => API.patch(`/user/admin/${id}/role`, { role }),
  suspend: (id: string) => API.patch(`/user/admin/${id}/suspend`),
  unsuspend: (id: string) => API.patch(`/user/admin/${id}/unsuspend`),
  remove: (id: string) => API.delete(`/user/admin/${id}`),
};

export const reportAPI = {
  list: (status?: string, page = 1, limit = 50) =>
    API.get<AppReport[]>('/reports/admin/all', { params: { page, limit, ...(status ? { status } : {}) } }),
  setStatus: (id: string, status: string, action_taken?: string) =>
    API.patch(`/reports/admin/${id}/status`, { status, action_taken }),
};

export const eventAPI = {
  // upcoming=false -> include past/ended events too
  list: () => API.get<LiveEvent[]>('/events', { params: { upcoming: 'false', limit: 100 } }),
  create: (data: {
    title: string; description?: string; image_url?: string; stream_url: string;
    scheduled_start: string; scheduled_end?: string;
  }) => API.post<LiveEvent>('/events', data),
  setStatus: (id: string, status: string) => API.patch(`/events/${id}/status`, { status }),
  update: (id: string, data: Partial<LiveEvent>) => API.patch(`/events/${id}`, data),
  remove: (id: string) => API.delete(`/events/${id}`),
};

export const notificationAPI = {
  broadcast: (title: string, message: string) =>
    API.post<{ success: boolean; message: string }>('/notifications/admin/broadcast', { title, message }),
};

/** Upload image to Neon Object Storage. Returns key (store in DB) + temporary signed url. */
export const uploadAPI = {
  media: async (file: File): Promise<{ key: string; url: string; expiresIn: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    // let the browser set the multipart boundary
    const res = await API.post('/upload/media', formData, { timeout: 120000 });
    return res.data;
  },
  signedUrl: async (keyOrUrl: string): Promise<string> => {
    if (keyOrUrl.startsWith('http://') || keyOrUrl.startsWith('https://')) return keyOrUrl;
    const res = await API.get('/upload/signed-url', { params: { key: keyOrUrl, expires: 3600 } });
    return res.data.url as string;
  },
};
