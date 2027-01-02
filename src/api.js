const BASE = '/api';

const KEY = 'vastra_v2_user';
const stored = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
let refreshing = null;

function renew() {
  refreshing ||= fetch(`${BASE}/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: stored()?.refreshToken })
  })
    .then(async (r) => {
      if (r.ok) localStorage.setItem(KEY, JSON.stringify(await r.json()));
      else if (r.status === 401) {
        localStorage.removeItem(KEY);
        window.location.reload();
      }
      return r.ok;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

async function req(path, options = {}, retried = false) {
  const token = stored()?.token;
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
  });
  if (res.status === 401 && path !== '/login' && !retried && (await renew())) return req(path, options, true);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (email, password) => req('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  createOwner: (payload) => req('/owners', { method: 'POST', body: JSON.stringify(payload) }),
  registerOwner: (payload) => fetch(`${BASE}/owner-registration`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(async (res) => { const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || `Registration failed (${res.status})`); return data; }),
  getOverview: () => req('/overview'),
  getRawMaterials: () => req('/raw-materials'),
  addRawMaterial: (payload) => req('/raw-materials', { method: 'POST', body: JSON.stringify(payload) }),
  getOrders: () => req('/orders'),
  checkOrder: (payload) => req('/orders/check', { method: 'POST', body: JSON.stringify(payload) }),
  createOrder: (payload) => req('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getTasks: () => req('/tasks'),
  updateTask: (id, status) => req(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getSales: (period = 'all') => req(`/sales?period=${encodeURIComponent(period)}`),
  getMaintenance: () => req('/maintenance'),
  getShadowOwner: () => req('/shadow-owner'),
  checkPurchasePrice: (payload) => req('/shadow-owner/check-purchase', { method: 'POST', body: JSON.stringify(payload) }),
  getWorkers: () => req('/workers'),
  addWorker: (payload) => req('/workers', { method: 'POST', body: JSON.stringify(payload) }),
  removeWorker: (id) => req(`/workers/${id}`, { method: 'DELETE' }),
  addAdvance: (id, payload) => req(`/workers/${id}/advances`, { method: 'POST', body: JSON.stringify(payload) }),
  getSettings: () => req('/settings'),
  updateSettings: (payload) => req('/settings', { method: 'PATCH', body: JSON.stringify(payload) }),
  recordPayment: (workerId, payload) => req(`/payroll/${workerId}/payment`, { method: 'POST', body: JSON.stringify(payload) }),
  getDesigns: () => req('/designs'),
  addDesign: (payload) => req('/designs', { method: 'POST', body: JSON.stringify(payload) }),
  updateDesign: (id, status) => req(`/designs/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getSupervisors: () => req('/supervisors'),
  addSupervisor: (payload) => req('/supervisors', { method: 'POST', body: JSON.stringify(payload) }),
  getMachines: () => req('/machines'),
  addMachine: (payload) => req('/machines', { method: 'POST', body: JSON.stringify(payload) }),
  getLogs: () => req('/logs'),
  addLog: (payload) => req('/logs', { method: 'POST', body: JSON.stringify(payload) }),
  getShiftReport: (date) => req(`/reports/shifts${date && date !== 'all' ? `?date=${encodeURIComponent(date)}` : ''}`),
  getPayroll: () => req('/payroll'),
  updateProposal: (id, status) => req(`/proposals/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  askCopilot: (question) => req('/ai/copilot', { method: 'POST', body: JSON.stringify({ question }) })
};
