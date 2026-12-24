import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002/api',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pj_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('pj_auth_token');
      localStorage.removeItem('pj_auth_user');
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/registro')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default api;
