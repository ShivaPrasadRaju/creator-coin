const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch wrapper for the backend API.
 * Automatically attaches the JWT token from localStorage.
 *
 * @param {string} endpoint  — path after /api  (e.g. '/auth/login')
 * @param {object} options   — { method, body, ... }
 * @returns {Promise<any>}   — parsed JSON response
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('cc_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}
