async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.details?.[0]?.message ||
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const studyApi = {
  // Modules
  getModules: () => request('/api/modules').then((res) => res.data),
  createModule: (payload) =>
    request('/api/modules', { method: 'POST', body: JSON.stringify(payload) }).then((res) => res.data),
  updateModule: (id, payload) =>
    request(`/api/modules/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((res) => res.data),
  deleteModule: (id) => request(`/api/modules/${id}`, { method: 'DELETE' }),

  // Assignments
  getAssignments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return request(`/api/assignments${qs ? `?${qs}` : ''}`).then((res) => res.data);
  },
  createAssignment: (payload) =>
    request('/api/assignments', { method: 'POST', body: JSON.stringify(payload) }).then((res) => res.data),
  updateAssignment: (id, payload) =>
    request(`/api/assignments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((res) => res.data),
  toggleAssignment: (id) =>
    request(`/api/assignments/${id}/toggle`, { method: 'PATCH' }).then((res) => res.data),
  deleteAssignment: (id) => request(`/api/assignments/${id}`, { method: 'DELETE' }),

  // Revision Sessions
  getRevisionSessions: () => request('/api/revision-sessions').then((res) => res.data),
  createRevisionSession: (payload) =>
    request('/api/revision-sessions', { method: 'POST', body: JSON.stringify(payload) }).then((res) => res.data),
  updateRevisionSession: (id, payload) =>
    request(`/api/revision-sessions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }).then((res) => res.data),
  toggleRevisionSession: (id) =>
    request(`/api/revision-sessions/${id}/toggle`, { method: 'PATCH' }).then((res) => res.data),
  deleteRevisionSession: (id) => request(`/api/revision-sessions/${id}`, { method: 'DELETE' }),

  // Dashboard & Reset
  getDashboardSummary: () => request('/api/dashboard/summary').then((res) => res.data),
  resetDemoData: () => request('/api/dashboard/reset-demo', { method: 'POST' }),
  clearAllData: () => request('/api/dashboard/clear-all', { method: 'DELETE' }),
};