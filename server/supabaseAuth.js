const base = () => process.env.SUPABASE_URL.replace(/\/$/, '');
const key = () => process.env.SUPABASE_SECRET_KEY;

async function call(path, { method = 'GET', body, token } = {}) {
  const headers = { apikey: key(), 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (!key().startsWith('sb_')) headers.Authorization = `Bearer ${key()}`;
  const res = await fetch(`${base()}/auth/v1${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.msg || data.error_description || 'Authentication failed'), { status: res.status });
  return data;
}

export const toUser = (u) => ({
  id: u.id,
  email: u.email,
  name: u.user_metadata?.name || u.email,
  shift: u.user_metadata?.shift,
  role: u.app_metadata?.role
});
export const signIn = (email, password) => call('/token?grant_type=password', { method: 'POST', body: { email, password } });
export const refresh = (refresh_token) => call('/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token } });
export const getUser = async (token) => toUser(await call('/user', { token }));
export const createUser = ({ email, password, role, name, shift }) =>
  call('/admin/users', { method: 'POST', body: { email, password, email_confirm: true, app_metadata: { role }, user_metadata: { name, shift } } });

export async function ensureOwner() {
  const { OWNER_EMAIL: email, OWNER_PASSWORD: password } = process.env;
  if (!email || !password) return console.log('OWNER_EMAIL / OWNER_PASSWORD not set: owner not created');
  if (password.length < 10) throw new Error('OWNER_PASSWORD must be at least 10 characters');
  try {
    await createUser({ email, password, role: 'owner', name: 'Factory Owner' });
    console.log('Owner account created');
  } catch (e) {
    if (e.status !== 422) throw e; // 422 = already exists
  }
}
