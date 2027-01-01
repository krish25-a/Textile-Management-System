const base = () => process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = () => process.env.SUPABASE_PUBLISHABLE_KEY;

async function authCall(path, { method = 'GET', body, token } = {}) {
  if (!base() || !key()) throw new Error('Supabase configuration is incomplete');
  const headers = { apikey: key(), 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base()}/auth/v1${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.msg || data.error_description || 'Authentication failed'), { status: res.status });
  return data;
}

async function bridge(action, payload = {}, token) {
  if (!base() || !key()) throw new Error('Supabase configuration is incomplete');
  const headers = { apikey: key(), 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base()}/functions/v1/vastra-bridge`, { method: 'POST', headers, body: JSON.stringify({ action, ...payload }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Supabase operation failed'), { status: res.status });
  return data;
}

export const toUser = (u) => ({
  id: u.id,
  email: u.email,
  name: u.user_metadata?.name || u.email,
  shift: u.user_metadata?.shift,
  role: u.app_metadata?.role
});
export const signIn = (email, password) => authCall('/token?grant_type=password', { method: 'POST', body: { email, password } });
export const refresh = (refresh_token) => authCall('/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token } });
export const getUser = async (token) => toUser(await authCall('/user', { token }));
export const registerOwner = (payload) => bridge('registerOwner', payload);
export const createUser = ({ email, password, role, name, shift }, token) =>
  bridge('createSupervisor', { email, password, role, name, shift }, token);

export async function ensureOwner() {
  const { OWNER_EMAIL: email, OWNER_PASSWORD: password } = process.env;
  if (!email || !password) return;
  if (password.length < 12) throw new Error('OWNER_PASSWORD must be at least 12 characters');
  try { await registerOwner({ email, password, name: 'Factory Owner' }); }
  catch (e) { if (e.status !== 409) throw e; }
}
