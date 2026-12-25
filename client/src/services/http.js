import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim();

  if (!raw) {
    // Never silently fall back to localhost in production builds.
    if (import.meta.env.PROD) return '';
    return 'http://localhost:5000/api';
  }

  const clean = raw.replace(/\/+$/, '');
  return /\/api$/i.test(clean) ? clean : `${clean}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/i, '');

export const http = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 60000,
  withCredentials: true,
});

http.interceptors.request.use((cfg) => {
  if (!API_BASE_URL) {
    return Promise.reject(
      new Error('API base URL is missing. Configure VITE_API_URL in your deployment environment and redeploy.')
    );
  }
  const t = localStorage.getItem('swms_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
