import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadDb, saveDb, initDb, flushDb } from './textileStorage.js';
import { runMultiAgentPipeline, computeSmartPayroll } from './multiAgent.js';
import { runGeminiCopilot } from './geminiCopilot.js';
import { evaluateOrderFeasibility, computeSalesAndProfit, computeMaintenanceStatus } from './automationAgents.js';
import { evaluatePurchasePrice, computeShadowOwnerInsights } from './shadowOwner.js';

import { signIn, refresh as refreshSession, getUser, createUser, registerOwner, ensureOwner, toUser } from './supabaseAuth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

const session = (d) => ({ ...toUser(d.user), token: d.access_token, refreshToken: d.refresh_token });

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = session(await signIn(String(email || '').trim(), String(password || '')));
    if (!['owner', 'supervisor'].includes(user.role)) return res.status(403).json({ error: 'No access for this account' });
    res.json(user);
  } catch {
    res.status(401).json({ error: 'Invalid email or password' });
  }
});
app.post('/api/refresh', async (req, res) => {
  try {
    res.json(session(await refreshSession(req.body?.refreshToken)));
  } catch {
    res.status(401).json({ error: 'Session expired' });
  }
});

// Public owner registration. New users can create their own owner login.
app.post('/api/owner-registration', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (name.length < 2 || name.length > 100) return res.status(400).json({ error: 'Enter a valid name (2–100 characters).' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 12 || password.length > 128) return res.status(400).json({ error: 'Password must be 12–128 characters long.' });
  try {
    const created = await registerOwner({ email, password, name });
    return res.status(201).json({ id: created.id, email: created.email, name, role: 'owner' });
  } catch (e) {
    if (e.status === 422 || e.status === 409) return res.status(409).json({ error: 'An account with this email already exists.' });
    console.error('Public owner registration failed:', e.message);
    return res.status(500).json({ error: 'Could not create owner account. Please try again later.' });
  }
});

// Every other /api route needs a valid login. Supervisors get only what their portal uses.
const SUPERVISOR_ROUTES = ['GET /machines', 'GET /workers', 'GET /logs', 'POST /logs'];
app.use('/api', async (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  try {
    req.user = await getUser(token);
    await initDb(token);
  } catch {
    return res.status(401).json({ error: 'Please sign in' });
  }
  const route = `${req.method} ${req.path.toLowerCase().replace(/\/+$/, '')}`;
  if (req.user.role === 'owner' || (req.user.role === 'supervisor' && SUPERVISOR_ROUTES.includes(route))) return next();
  res.status(403).json({ error: 'Not allowed' });
});

app.use('/api', async (req, res, next) => {
  try {
    // Database initialized with the authenticated user's session in the auth middleware.
  } catch (e) {
    console.error(e.message);
    return res.status(503).json({ error: 'Database unavailable' });
  }
  const send = res.json.bind(res);
  res.json = (body) => {
    flushDb().then(
      () => send(body),
      () => { res.status(500); send({ error: 'Could not save. Please try again.' }); }
    );
    return res;
  };
  next();
});

app.get('/api/overview', (_req, res) => {
  const db = loadDb();
  const payroll = computeSmartPayroll(db);
  const totalPicks = db.pickLogs.reduce((s, l) => s + l.picks, 0);
  const dayPicks = db.pickLogs.filter((l) => l.shift === 'Day').reduce((s, l) => s + l.picks, 0);
  const nightPicks = db.pickLogs.filter((l) => l.shift === 'Night').reduce((s, l) => s + l.picks, 0);

  // Backfill a read-only four-agent assessment for existing historical logs.
  // This makes the Copilot useful immediately after first login, before a new
  // supervisor log has been submitted. Never persist or mutate historical data.
  let displayedAgentRuns = db.agentRuns || [];
  let displayedProposals = db.actionProposals || [];
  if (displayedAgentRuns.length === 0 && db.pickLogs.length > 0) {
    const latestLog = [...db.pickLogs].sort((a, b) =>
      String(b.date).localeCompare(String(a.date)) || Number(a.picks) - Number(b.picks)
    )[0];
    const assessmentDb = structuredClone(db);
    const generatedRun = runMultiAgentPipeline(latestLog, assessmentDb);
    displayedAgentRuns = [generatedRun];
    const knownIds = new Set(displayedProposals.map((p) => p.id));
    displayedProposals = [
      ...displayedProposals,
      ...assessmentDb.actionProposals.filter((p) => !knownIds.has(p.id))
    ];
  }

  res.json({
    kpis: {
      totalPicks,
      dayPicks,
      nightPicks,
      netPayroll: payroll.totalNetPayable,
      workerCount: db.workers.length,
      supervisorCount: db.supervisors.length,
      pendingProposals: displayedProposals.filter((a) => a.status === 'pending').length
    },
    machines: db.machines,
    pickLogs: db.pickLogs,
    agentRuns: displayedAgentRuns,
    actionProposals: displayedProposals
  });
});

app.post('/api/owners', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (name.length < 2 || name.length > 100) return res.status(400).json({ error: 'Enter a valid name (2–100 characters).' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 12 || password.length > 128) return res.status(400).json({ error: 'Password must be 12–128 characters long.' });
  try {
    const created = await createUser({ email, password, role: 'owner', name });
    return res.status(201).json({ id: created.id, email: created.email, name: created.user_metadata?.name || name, role: 'owner' });
  } catch (e) {
    if (e.status === 422 || e.status === 409) return res.status(409).json({ error: 'An account with this email may already exist.' });
    console.error('Owner account creation failed:', e.message);
    return res.status(500).json({ error: 'Could not create owner account. Check the authentication service configuration.' });
  }
});

// Raw Materials
app.get('/api/raw-materials', (_req, res) => {
  const db = loadDb();
  const list = db.rawMaterials.map((r) => ({ ...r, leftKg: Math.max(0, r.boughtKg - r.assignedKg) }));
  res.json(list);
});
app.post('/api/raw-materials', (req, res) => {
  const db = loadDb();
  const rm = {
    id: `RM-${db.rawMaterials.length + 1}`,
    name: req.body.name || 'Cotton Yarn',
    date: req.body.date || new Date().toISOString().slice(0, 10),
    boughtKg: Number(req.body.boughtKg) || 0,
    assignedKg: 0,
    costPerKg: Number(req.body.costPerKg) || 300,
    supplier: req.body.supplier || 'Supplier'
  };
  db.rawMaterials.unshift(rm);
  saveDb(db);
  res.status(201).json({ ...rm, leftKg: rm.boughtKg });
});

// Orders + AI Feasibility Check
app.get('/api/orders', (_req, res) => res.json(loadDb().orders));
app.post('/api/orders/check', (req, res) => res.json(evaluateOrderFeasibility(req.body || {}, loadDb())));
app.post('/api/orders', (req, res) => {
  const db = loadDb();
  const check = evaluateOrderFeasibility(req.body || {}, db);
  const order = {
    id: `Order ${db.orders.length + 1}`,
    buyer: req.body.buyer || 'New Buyer',
    fabric: req.body.fabric || 'Cotton Fabric',
    meters: Number(req.body.meters) || 5000,
    gsm: Number(req.body.gsm) || 140,
    width: Number(req.body.width) || 58,
    pricePerMeter: Number(req.body.pricePerMeter) || 120,
    deadline: req.body.deadline || '2027-01-20',
    materialId: db.rawMaterials[0]?.id || 'RM-1',
    requiredKg: check.requiredKg,
    status: 'in-progress',
    completedDate: null,
    verdict: check.verdict
  };
  // Material reservation is recalculated from the order ledger by textileStorage.
  // Do not increment a stock lot here; doing so double-counts reservations on refresh.
  db.orders.unshift(order);
  db.tasks.unshift({
    id: `Task ${db.tasks.length + 1}`,
    orderId: order.id,
    title: `${order.buyer} — ${order.fabric}`,
    machineId: req.body.machineId || 'Loom 6',
    targetMeters: order.meters,
    completedMeters: 0,
    status: 'active',
    startedAt: new Date().toISOString().slice(0, 10),
    endedAt: null
  });
  saveDb(db);
  res.status(201).json({ order, check });
});

// Production Tasks (Start / End)
app.get('/api/tasks', (_req, res) => {
  const db = loadDb();
  res.json(
    db.tasks.map((t) => ({
      ...t,
      pendingMeters: Math.max(0, t.targetMeters - t.completedMeters),
      pct: Math.min(100, Math.round((t.completedMeters / Math.max(t.targetMeters, 1)) * 100))
    }))
  );
});
app.patch('/api/tasks/:id', (req, res) => {
  const db = loadDb();
  const task = db.tasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const nextStatus = req.body.status || task.status;

  // Enforce single active running task at a time: pause others to 'pending'
  if (nextStatus === 'active') {
    for (const t of db.tasks) {
      if (t.id !== task.id && t.status === 'active') {
        t.status = 'pending';
      }
    }
    task.startedAt = task.startedAt || new Date().toISOString().slice(0, 10);
  }

  task.status = nextStatus;
  if (task.status === 'ended') {
    task.endedAt = new Date().toISOString().slice(0, 10);
    task.completedMeters = task.targetMeters;
    const ord = db.orders.find((o) => o.id === task.orderId);
    if (ord) {
      ord.status = 'completed';
      ord.completedDate = task.endedAt;
    }
  }
  saveDb(db);
  res.json(task);
});

// Sales & Profit per Task
app.get('/api/sales', (req, res) => {
  res.json(computeSalesAndProfit(loadDb(), req.query.period || 'all'));
});

// AI Shadow Owner: Decision Memory, Purchase Guard, Task Priority & Worker Ratings
app.get('/api/shadow-owner', (_req, res) => res.json(computeShadowOwnerInsights(loadDb())));
app.post('/api/shadow-owner/check-purchase', (req, res) => {
  const db = loadDb();
  const result = evaluatePurchasePrice(req.body || {}, db);
  if (result.verdict === 'DO NOT PURCHASE') {
    db.decisionMemory = db.decisionMemory || [];
    db.decisionMemory.unshift({
      id: `MEM-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      category: 'Purchase Guard',
      decision: `Flagged ${req.body?.name || 'yarn'} at ₹${result.costPerKg}/kg`,
      predicted: `Save ₹${result.extraSpend.toLocaleString('en-IN')} by rejecting overpriced quote`,
      actual: 'Blocked by Shadow Owner AI',
      outcome: 'PROTECTED'
    });
    saveDb(db);
  }
  res.json(result);
});

// Maintenance AI
app.get('/api/maintenance', (_req, res) => {
  res.json(computeMaintenanceStatus(loadDb()));
});

// Directory
app.get('/api/workers', (_req, res) => res.json(loadDb().workers));
app.post('/api/workers', (req, res) => {
  const db = loadDb();
  const worker = {
    id: `wrk-${Date.now()}`,
    name: String(req.body.name || 'New Worker').trim(),
    skillLevel: req.body.skillLevel || 'Mid',
    phone: req.body.phone || '',
    preferredMachine: req.body.preferredMachine || 'Loom 1',
    advanceBalance: Number(req.body.advanceBalance) || 0,
    active: true
  };
  db.workers.push(worker);
  saveDb(db);
  res.status(201).json(worker);
});

app.delete('/api/workers/:id', (req, res) => {
  const db = loadDb();
  db.workers = db.workers.filter((w) => w.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/workers/:id/advances', (req, res) => {
  const db = loadDb();
  const adv = {
    id: `ADV-${Date.now()}`,
    workerId: req.params.id,
    amount: Number(req.body.amount) || 0,
    date: req.body.date || new Date().toISOString().slice(0, 10),
    note: req.body.note || 'Mid-month advance'
  };
  db.advances = db.advances || [];
  db.advances.unshift(adv);
  saveDb(db);
  res.status(201).json(adv);
});

app.get('/api/settings', (_req, res) =>
  res.json(loadDb().settings || { dayBasePicks: 180000, dayBonusPer10k: 30, nightBasePicks: 190000, nightBonusPer10k: 35 })
);
app.patch('/api/settings', (req, res) => {
  const db = loadDb();
  db.settings = {
    dayBasePicks: Number(req.body.dayBasePicks) || 180000,
    dayBonusPer10k: Number(req.body.dayBonusPer10k) || 0,
    nightBasePicks: Number(req.body.nightBasePicks) || 190000,
    nightBonusPer10k: Number(req.body.nightBonusPer10k) || 0
  };
  saveDb(db);
  res.json(db.settings);
});

app.post('/api/payroll/:workerId/payment', (req, res) => {
  const db = loadDb();
  const pay = {
    id: `PAY-${Date.now()}`,
    workerId: req.params.workerId,
    amount: Number(req.body.amount) || 0,
    date: req.body.date || new Date().toISOString().slice(0, 10),
    note: req.body.note || 'Salary payment'
  };
  db.payments = db.payments || [];
  db.payments.unshift(pay);
  saveDb(db);
  res.status(201).json(pay);
});

// Real Saree Design Studio
app.get('/api/designs', (_req, res) => res.json(loadDb().designs || []));
app.post('/api/designs', (req, res) => {
  const db = loadDb();
  db.designs = db.designs || [];
  const design = {
    id: `DES-${db.designs.length + 1}`,
    name: req.body.name || 'New Saree Design',
    buyer: req.body.buyer || 'Buyer',
    designer: req.body.designer || 'Designer',
    hookCount: Number(req.body.hookCount) || 1344,
    pickDensity: req.body.pickDensity || '140 PPI',
    feederColors: req.body.feederColors || '',
    fileName: req.body.fileName || '',
    status: req.body.status || 'Requested',
    machineId: req.body.machineId || 'Loom 1',
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.designs.unshift(design);
  saveDb(db);
  res.status(201).json(design);
});
app.patch('/api/designs/:id', (req, res) => {
  const db = loadDb();
  const d = (db.designs || []).find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Design not found' });
  d.status = req.body.status || d.status;
  saveDb(db);
  res.json(d);
});

app.get('/api/supervisors', (_req, res) => res.json(loadDb().supervisors));
app.post('/api/supervisors', async (req, res) => {
  const name = String(req.body.name || 'Supervisor').trim();
  const shift = req.body.shift || 'Day';
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'sup';
  const email = `${slug}${crypto.randomInt(1000, 9999)}@vastra.local`;
  const password = crypto.randomBytes(9).toString('base64url');
  try {
    const u = await createUser({ email, password, role: 'supervisor', name, shift }, (req.headers.authorization || '').replace(/^Bearer /, ''));
    const supervisor = { id: u.id, name, email, shift, phone: req.body.phone || '', active: true, createdAt: new Date().toISOString().slice(0, 10) };
    const db = loadDb();
    db.supervisors.push(supervisor);
    saveDb(db);
    res.status(201).json({ ...supervisor, password }); // shown once, never stored
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/machines', (_req, res) => res.json(loadDb().machines));
app.post('/api/machines', (req, res) => {
  const db = loadDb();
  const name = String(req.body?.name || '').trim();
  const type = req.body?.type === 'Rapier' ? 'Rapier' : 'Airjet';
  const targetPicks = Number(req.body?.targetPicks) || 180000;
  const ratePer1000Picks = Number(req.body?.ratePer1000Picks) || (type === 'Rapier' ? 0.85 : 0.9);
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: 'Enter a machine name (2–80 characters).' });
  if (targetPicks < 50000 || targetPicks > 300000) return res.status(400).json({ error: 'Target picks must be between 50,000 and 300,000.' });
  if (ratePer1000Picks <= 0 || ratePer1000Picks > 100) return res.status(400).json({ error: 'Enter a valid payroll rate per 1,000 picks.' });
  const nextNumber = db.machines.reduce((max, m) => Math.max(max, Number(String(m.id).match(/Loom\s+(\d+)/i)?.[1] || 0)), 0) + 1;
  const machine = {
    id: `Loom ${nextNumber}`, name, type, targetPicks, maxPicksPerShift: Math.round(targetPicks * 1.1),
    dayLimit: targetPicks, nightLimit: targetPicks, ratePer1000Picks,
    status: 'idle', healthScore: 100, row: Math.floor(db.machines.length / 3), col: db.machines.length % 3,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.machines.push(machine);
  saveDb(db);
  res.status(201).json(machine);
});
app.get('/api/logs', (_req, res) => res.json(loadDb().pickLogs));
app.post('/api/logs', (req, res) => {
  const db = loadDb();
  const { date, machineId, workerId, picks, meters, downtimeMin, notes } = req.body || {};
  const worker = db.workers.find((w) => w.id === workerId && w.active !== false);
  if (!worker) return res.status(400).json({ error: 'Select an active worker before submitting the shift log.' });
  if (!['Day', 'Night'].includes(req.body?.shift)) return res.status(400).json({ error: 'Select Day or Night shift.' });
  if (!db.machines.some((m) => m.id === machineId)) return res.status(400).json({ error: 'Select a valid machine.' });
  const logMeters = Number(meters) || Math.round((Number(picks) || 0) / 240);
  const log = {
    id: `LOG-${110 + db.pickLogs.length}`,
    date: date || new Date().toISOString().slice(0, 10),
    shift: req.body.shift === 'Night' ? 'Night' : 'Day',
    machineId: machineId || 'Loom 1',
    workerId: worker?.id || workerId,
    workerName: worker?.name || req.body.workerName || 'Worker',
    supervisorName: req.user.name,
    picks: Number(picks) || 0,
    meters: logMeters,
    downtimeMin: Number(downtimeMin) || 0,
    notes: notes || ''
  };
  db.pickLogs.unshift(log);

  // Live-add supervisor's entered cloth meters to the currently running production task
  const activeTask =
    db.tasks.find((t) => t.status === 'active' && t.machineId === log.machineId) ||
    db.tasks.find((t) => t.status === 'active');
  if (activeTask) {
    activeTask.completedMeters = Math.min(activeTask.targetMeters, activeTask.completedMeters + logMeters);
    // Auto-deduct yarn kg from Raw Materials based on active order GSM & width
    const order = db.orders.find((o) => o.id === activeTask.orderId);
    const rm = order ? db.rawMaterials.find((r) => r.id === order.materialId) : db.rawMaterials[0];
    if (order && rm) {
      const kgUsed = Math.round(((order.gsm * (order.width * 0.0254)) / 1000) * logMeters * 1.05);
      const leftKg = rm.boughtKg - rm.assignedKg;
      if (leftKg < 500) {
        db.actionProposals.unshift({
          id: `ACT-${Date.now()}-RM`,
          agent: 'Inventory Agent',
          severity: 'warning',
          title: `Low stock alert: ${rm.name}`,
          reason: `Estimated ${kgUsed} kg yarn consumption for ${logMeters}m on ${order.id}. Only ${Math.max(0, leftKg)} kg unallocated in this stock lot (below 500 kg reorder level).`,
          machineId: log.machineId,
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
      }
    }
  }

  const agentRun = runMultiAgentPipeline(log, db);
  saveDb(db);
  res.status(201).json({ log, agentRun, updatedTask: activeTask || null });
});

app.get('/api/reports/shifts', (req, res) => {
  const db = loadDb();
  const { date } = req.query;
  const filtered = date ? db.pickLogs.filter((l) => l.date === date) : db.pickLogs;
  const dates = Array.from(new Set(db.pickLogs.map((l) => l.date))).sort().reverse();
  const byMachine = db.machines.map((m) => {
    const logs = filtered.filter((l) => l.machineId === m.id);
    const dayPicks = logs.filter((l) => l.shift === 'Day').reduce((s, l) => s + l.picks, 0);
    const nightPicks = logs.filter((l) => l.shift === 'Night').reduce((s, l) => s + l.picks, 0);
    return {
      machineId: m.id,
      machineName: m.name,
      dayPicks,
      nightPicks,
      totalPicks: dayPicks + nightPicks,
      downtime: logs.reduce((s, l) => s + l.downtimeMin, 0),
      entries: logs.length
    };
  });
  res.json({ dates, selectedDate: date || 'all', byMachine, logs: filtered });
});

app.get('/api/payroll', (_req, res) => res.json(computeSmartPayroll(loadDb())));

app.patch('/api/proposals/:id', (req, res) => {
  const db = loadDb();
  const prop = db.actionProposals.find((a) => a.id === req.params.id);
  if (!prop) return res.status(404).json({ error: 'Not found' });
  prop.status = req.body.status || 'approved';
  saveDb(db);
  res.json(prop);
});

app.post('/api/ai/copilot', async (req, res) => {
  const result = await runGeminiCopilot(req.body?.question, loadDb());
  res.json(result);
});

const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));

await ensureOwner().catch((e) => console.error("Owner setup failed:", e.message));
if (!process.env.VERCEL) app.listen(PORT, () => console.log(`VastraOS Full Multi-Agent Server running on http://localhost:${PORT}`));

export default app;
