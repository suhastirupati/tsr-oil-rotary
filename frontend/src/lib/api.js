import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

export const TOKEN_KEY = 'tsr_auth_token';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      (err.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : null) ||
      err.message ||
      'Something went wrong. Please try again.';
    const wrapped = new Error(message);
    wrapped.status = err.response?.status;
    wrapped.details = err.response?.data?.details;
    return Promise.reject(wrapped);
  }
);

export function resolveAssetUrl(url) {
  if (!url) return '/images/oil-groundnut.svg';
  if (/^https?:\/\//i.test(url) || url.startsWith('/images/')) return url;
  if (url.startsWith('/uploads/') && import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}${url}`;
  }
  return url;
}
