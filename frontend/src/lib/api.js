const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function getToken() {
  return localStorage.getItem('accessToken');
}

async function request(path, { method = 'GET', body, tokenRequired = true, headers = {} } = {}) {
  const url = `${API_BASE_URL}${path}`;

  const headersFinal = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...headers
  };

  if (tokenRequired) {
    const token = getToken();
    if (token) headersFinal['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers: headersFinal,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  auth: {
    register: (payload) => request('/api/auth/register', { method: 'POST', body: payload, tokenRequired: false }),
    login: (payload) => request('/api/auth/login', { method: 'POST', body: payload, tokenRequired: false }),
    me: () => request('/api/auth/me', { method: 'GET' })
  },
  quizzes: {
    list: () => request('/api/quizzes', { method: 'GET' }),
    create: (payload) => request('/api/quizzes', { method: 'POST', body: payload }),
    deactivate: (quizId) => request(`/api/quizzes/${quizId}/deactivate`, { method: 'PATCH' }),
    delete: (quizId) => request(`/api/quizzes/${quizId}`, { method: 'DELETE' }),
    submissions: (quizId) => request(`/api/quizzes/${quizId}/submissions`, { method: 'GET' })
  },
  questions: {
    add: (quizId, payload) => request(`/api/quizzes/${quizId}/questions`, { method: 'POST', body: payload })
  },
  attempts: {
    start: (quizId) => request(`/api/attempts/${quizId}/start`, { method: 'POST', body: {} }),
    submit: (quizId, payload) => request(`/api/attempts/${quizId}/submit`, { method: 'POST', body: payload }),
    history: () => request('/api/attempts/me', { method: 'GET' })
  }
};

