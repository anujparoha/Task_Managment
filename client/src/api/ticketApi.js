const API_BASE = '/api';
const TOKEN_STORAGE_KEY = 'ticketdesk_token';

let unauthorizedHandler = null;

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && !options.skipAuthRedirect) {
      unauthorizedHandler();
    }
    const details = Array.isArray(payload.details) ? ` (${payload.details.join('; ')})` : '';
    const err = new Error(`${payload.message || 'Request failed'}${details}`);
    err.status = response.status;
    throw err;
  }
  return payload;
}

export const authApi = {
  signup(data) {
    return request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuthRedirect: true
    });
  },

  login(data) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuthRedirect: true
    });
  },

  me() {
    return request('/auth/me', { skipAuthRedirect: true });
  },

  listUsers() {
    return request('/auth/users');
  }
};

export const ticketApi = {
  getHealth() {
    return request('/health', { skipAuthRedirect: true });
  },

  listTickets(params = {}) {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.priority && params.priority !== 'all') query.set('priority', params.priority);
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.sort) query.set('sort', params.sort);

    const qs = query.toString();
    return request(`/tickets${qs ? `?${qs}` : ''}`);
  },

  getTicket(id) {
    return request(`/tickets/${encodeURIComponent(id)}`);
  },

  createTicket(data) {
    return request('/tickets', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateTicket(id, data) {
    return request(`/tickets/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  patchTicket(id, data) {
    return request(`/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  deleteTicket(id) {
    return request(`/tickets/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }
};
