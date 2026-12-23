const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('gm_token');
  const isAuthRequest = /\/auth\/(login|register|verify-email|resend-verification|forgot-password|verify-reset-otp|reset-password)$/.test(endpoint);

  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    const error = new Error('Unable to connect to the server. Check your internet connection.');
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  const requestId = response.headers.get('X-Request-ID');
  const contentType = response.headers.get('content-type');

  let data = null;

  try {
    data = contentType?.includes('application/json')
      ? await response.json()
      : await response.text();
  } catch {
    // Non-JSON or empty response body.
  }

  if (!response.ok) {
    const error = new Error(
      data?.error?.message ||
      data?.message ||
      (typeof data?.error === 'string' ? data.error : null) ||
      'Something went wrong.'
    );

    error.status = response.status;
    error.code = data?.error?.code || 'REQUEST_ERROR';
    error.details = data?.error?.details || null;
    error.requestId = requestId || data?.requestId || null;
    error.data = data;

    if (response.status === 401 && token && !isAuthRequest) {
      window.dispatchEvent(new CustomEvent('gm:session-expired'));
    }

    throw error;
  }

  return data;
}

export const api = {
  get: (url) => apiRequest(url),
  post: (url, body) => apiRequest(url, {
    method: 'POST',
    body: JSON.stringify(body),
  }),
  put: (url, body) => apiRequest(url, {
    method: 'PUT',
    body: JSON.stringify(body),
  }),
  patch: (url, body) => apiRequest(url, {
    method: 'PATCH',
    body: JSON.stringify(body),
  }),
  delete: (url) => apiRequest(url, { method: 'DELETE' }),
};
