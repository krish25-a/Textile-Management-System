import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'vastra-v2-db.json');

try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch { /* read-only host */ }

function createSeedData() {
  return {
    demoDataRevision: 3,
    owner: { id: 'owner', name: 'Factory Owner', email: 'owner@vastra.local', password: 'owner123', role: 'owner' },
    supervisors: [
      { id: 'sup-1', name: 'Rajesh Sharma', email: 'rajesh@vastra.local', password: 'sup123', shift: 'Day', phone: '+91 98250 11201', active: true, createdAt: '2026-12-01' },
      { id: 'sup-2', name: 'Vikram Singh', email: 'vikram@vastra.local', password: 'sup456', shift: 'Night', phone: '+91 98250 11202', active: true, createdAt: '2026-12-05' }
    ],
    workers: [
      { id: 'wrk-1', name: 'Ramesh Patel', skillLevel: 'Senior', phone: '+91 98791 40101', preferredMachine: 'Loom 1', advanceBalance: 1200, active: true },
      { id: 'wrk-2', name: 'Suresh Verma', skillLevel: 'Senior', phone: '+91 98791 40102', preferredMachine: 'Loom 2', advanceBalance: 500, active: true },
      { id: 'wrk-3', name: 'Mahesh Yadav', skillLevel: 'Mid', phone: '+91 98791 40103', preferredMachine: 'Loom 4', advanceBalance: 800, active: true },
      { id: 'wrk-4', name: 'Karan Nair', skillLevel: 'Senior', phone: '+91 98791 40104', preferredMachine: 'Loom 5', advanceBalance: 0, active: true }
    ],
    machines: [
      { id: 'Loom 1', name: 'Airjet Loom 1', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 96, row: 0, col: 0 },
      { id: 'Loom 2', name: 'Airjet Loom 2', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 93, row: 0, col: 1 },
      { id: 'Loom 3', name: 'Rapier Loom 3', type: 'Rapier', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.85, status: 'running', healthScore: 91, row: 0, col: 2 },
      { id: 'Loom 4', name: 'Airjet Loom 4', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'alert', healthScore: 72, row: 1, col: 0 },
      { id: 'Loom 5', name: 'Rapier Loom 5', type: 'Rapier', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.85, status: 'running', healthScore: 95, row: 1, col: 1 },
      { id: 'Loom 6', name: 'Airjet Loom 6', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 90, row: 1, col: 2 },
      { id: 'Loom 7', name: 'Airjet Loom 7', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 94, row: 2, col: 0 },
      { id: 'Loom 8', name: 'Rapier Loom 8', type: 'Rapier', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.85, status: 'idle', healthScore: 87, row: 2, col: 1 }
    ],
    rawMaterials: [
      { id: 'RM-1', name: '40s Combed Cotton Yarn', date: '2026-12-20', boughtKg: 4500, assignedKg: 1625, costPerKg: 285, supplier: 'Vardhman Spinning' },
      { id: 'RM-2', name: '30s Carded Cotton Yarn', date: '2026-12-22', boughtKg: 4500, assignedKg: 1509, costPerKg: 280, supplier: 'Trident Yarns' },
      { id: 'RM-3', name: '20s Open-End Cotton Yarn', date: '2026-12-25', boughtKg: 4500, assignedKg: 1485, costPerKg: 270, supplier: 'Nitin Spinners' },
      { id: 'RM-4', name: 'Combed Cotton Yarn 40s', date: '2026-12-27', boughtKg: 4500, assignedKg: 1408, costPerKg: 275, supplier: 'Sutlej Textiles' }
    ],
    orders: [
      { id: 'Order 1', buyer: 'Arvind Retail', fabric: 'Cotton Poplin', meters: 3500, gsm: 150, width: 58, pricePerMeter: 100, deadline: '2027-01-08', materialId: 'RM-1', requiredKg: 811, status: 'completed', completedDate: '2026-12-28', verdict: 'ACCEPT' },
      { id: 'Order 2', buyer: 'Shahi Exports', fabric: 'Oxford Shirting', meters: 3500, gsm: 150, width: 58, pricePerMeter: 100, deadline: '2027-01-10', materialId: 'RM-2', requiredKg: 811, status: 'completed', completedDate: '2026-12-30', verdict: 'ACCEPT' },
      { id: 'Order 3', buyer: 'Raymond Workwear', fabric: 'Twill Canvas', meters: 3500, gsm: 160, width: 58, pricePerMeter: 100, deadline: '2027-01-12', materialId: 'RM-3', requiredKg: 866, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 4', buyer: 'Surat Textile House', fabric: 'Cotton Satin', meters: 3500, gsm: 140, width: 58, pricePerMeter: 100, deadline: '2027-01-15', materialId: 'RM-4', requiredKg: 757, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 5', buyer: 'K P Textiles', fabric: 'Cotton Drill', meters: 3250, gsm: 150, width: 58, pricePerMeter: 100, deadline: '2027-01-18', materialId: 'RM-1', requiredKg: 753, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 6', buyer: 'Arihant Fabrics', fabric: 'Poplin Shirting', meters: 3250, gsm: 145, width: 58, pricePerMeter: 100, deadline: '2027-01-20', materialId: 'RM-2', requiredKg: 728, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 7', buyer: 'Shreeji Exports', fabric: 'Cotton Twill', meters: 3000, gsm: 155, width: 58, pricePerMeter: 100, deadline: '2027-01-22', materialId: 'RM-3', requiredKg: 722, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 8', buyer: 'Narmada Textiles', fabric: 'Plain Weave Cotton', meters: 3000, gsm: 145, width: 58, pricePerMeter: 100, deadline: '2027-01-25', materialId: 'RM-4', requiredKg: 672, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' }
    ],
    tasks: [
      { id: 'Task 1', orderId: 'Order 1', title: 'Arvind Retail — Cotton Poplin', machineId: 'Loom 1', targetMeters: 3500, completedMeters: 3500, status: 'ended', startedAt: '2026-12-18', endedAt: '2026-12-28' },
      { id: 'Task 2', orderId: 'Order 2', title: 'Shahi Exports — Oxford Shirting', machineId: 'Loom 2', targetMeters: 3500, completedMeters: 3500, status: 'ended', startedAt: '2026-12-22', endedAt: '2026-12-30' },
      { id: 'Task 3', orderId: 'Order 3', title: 'Raymond Workwear — Twill Canvas', machineId: 'Loom 3', targetMeters: 3500, completedMeters: 2100, status: 'active', startedAt: '2026-12-26', endedAt: null },
      { id: 'Task 4', orderId: 'Order 4', title: 'Surat Textile House — Cotton Satin', machineId: 'Loom 4', targetMeters: 3500, completedMeters: 1650, status: 'active', startedAt: '2026-12-28', endedAt: null },
      { id: 'Task 5', orderId: 'Order 5', title: 'K P Textiles — Cotton Drill', machineId: 'Loom 5', targetMeters: 3250, completedMeters: 0, status: 'pending', startedAt: null, endedAt: null },
      { id: 'Task 6', orderId: 'Order 6', title: 'Arihant Fabrics — Poplin Shirting', machineId: 'Loom 6', targetMeters: 3250, completedMeters: 0, status: 'pending', startedAt: null, endedAt: null },
      { id: 'Task 7', orderId: 'Order 7', title: 'Shreeji Exports — Cotton Twill', machineId: 'Loom 7', targetMeters: 3000, completedMeters: 0, status: 'pending', startedAt: null, endedAt: null },
      { id: 'Task 8', orderId: 'Order 8', title: 'Narmada Textiles — Plain Weave Cotton', machineId: 'Loom 8', targetMeters: 3000, completedMeters: 0, status: 'pending', startedAt: null, endedAt: null }
    ],
    pickLogs: [
      { id: 'LOG-101', date: '2026-12-30', shift: 'Day', machineId: 'Loom 1', workerId: 'wrk-1', workerName: 'Ramesh Patel', supervisorName: 'Rajesh Sharma', picks: 184000, downtimeMin: 14, notes: 'Steady production' },
      { id: 'LOG-102', date: '2026-12-30', shift: 'Day', machineId: 'Loom 2', workerId: 'wrk-2', workerName: 'Suresh Verma', supervisorName: 'Rajesh Sharma', picks: 179000, downtimeMin: 18, notes: 'Routine cone change' },
      { id: 'LOG-103', date: '2026-12-30', shift: 'Night', machineId: 'Loom 4', workerId: 'wrk-3', workerName: 'Mahesh Yadav', supervisorName: 'Vikram Singh', picks: 158000, downtimeMin: 38, notes: 'Weft tension inspection advised' },
      { id: 'LOG-104', date: '2026-12-30', shift: 'Night', machineId: 'Loom 5', workerId: 'wrk-4', workerName: 'Karan Nair', supervisorName: 'Vikram Singh', picks: 188000, downtimeMin: 16, notes: 'Normal night run' }
    ],
    agentRuns: [],
    actionProposals: [
      { id: 'ACT-1', agent: 'Maintenance Agent', severity: 'critical', title: 'Service Loom 4 — 2 consecutive Night shifts below 190,000 picks', reason: 'Loom 4 averaged 120,000 picks vs 190,000 Night limit with 67 min avg downtime.', machineId: 'Loom 4', status: 'pending', createdAt: '2026-12-28 08:15' }
    ]
  };
}

function loadFile() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  if (!db.rawMaterials || !db.orders || !db.tasks) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  if (!db.settings) {
    db.settings = { dayBasePicks: 180000, dayBonusPer10k: 30, nightBasePicks: 190000, nightBonusPer10k: 35 };
  }
  if (!db.advances) {
    db.advances = [];
  }
  if (!db.payments) {
    db.payments = [];
  }
  if (!db.designs) {
    db.designs = [
      { id: 'DES-1', name: 'Bridal Temple Border', buyer: 'Arvind Retail', designer: 'Meera K.', hookCount: 1344, pickDensity: '140 PPI', feederColors: 'Maroon, Gold Zari, Cream', fileName: 'bridal_temple_1344.jc5', status: 'Live on Loom', machineId: 'Loom 1', createdAt: '2026-12-20' },
      { id: 'DES-2', name: 'Peacock Pallu Silk', buyer: 'Shahi Exports', designer: 'Anil D.', hookCount: 2688, pickDensity: '155 PPI', feederColors: 'Navy, Silver Zari, Teal', fileName: 'peacock_pallu_2688.bmp', status: 'Sample Ready', machineId: 'Loom 2', createdAt: '2026-12-26' }
    ];
  }
  return db;
}

function saveFile(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// ---- Supabase ----
const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
let cache = null;
let accessToken = null;
let queue = Promise.resolve();
let pending = null;

async function bridge(action, data) {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Supabase configuration is incomplete");
  if (!accessToken) throw new Error("A valid user session is required");
  const response = await fetch(`${SUPABASE_URL}/functions/v1/vastra-bridge`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...(data === undefined ? {} : { data }) })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Supabase request failed");
  return result;
}

function reconcileMaterialAssignments(db) {
  if (!Array.isArray(db.rawMaterials) || !Array.isArray(db.orders)) return;
  const before = db.rawMaterials.map((r) => Number(r.assignedKg || 0));
  db.rawMaterials.forEach((r) => { r.assignedKg = 0; });
  const orders = [...db.orders].sort((a, b) =>
    String(a.createdAt || a.deadline || a.id).localeCompare(String(b.createdAt || b.deadline || b.id))
  );
  for (const order of orders) {
    let remaining = Math.max(0, Number(order.requiredKg) || 0);
    const source = db.rawMaterials.find((r) => r.id === order.materialId);
    if (!source || remaining === 0) continue;
    const lots = db.rawMaterials
      .filter((r) => String(r.name).trim().toLowerCase() === String(source.name).trim().toLowerCase())
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    for (const lot of lots) {
      const available = Math.max(0, Number(lot.boughtKg || 0) - Number(lot.assignedKg || 0));
      const allocated = Math.min(available, remaining);
      lot.assignedKg += allocated;
      remaining -= allocated;
      if (remaining <= 0) break;
    }
    order.materialShortKg = remaining;
  }
  return db.rawMaterials.some((r, i) => before[i] !== Number(r.assignedKg || 0));
}

function migrateDemoData(db) {
  if (Number(db.demoDataRevision || 0) >= 3) return false;
  const seed = createSeedData();
  const seededIds = (prefix, count) => new Set(Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`));
  const seededOrderIds = seededIds('Order ', 12);
  const seededTaskIds = seededIds('Task ', 12);
  const seededMachineIds = new Set(Array.from({ length: 12 }, (_, i) => `Loom ${i + 1}`));
  const seededWorkerIds = new Set(Array.from({ length: 6 }, (_, i) => `wrk-${i + 1}`));
  const seededMaterialIds = new Set(Array.from({ length: 4 }, (_, i) => `RM-${i + 1}`));
  const seededLogIds = new Set(Array.from({ length: 9 }, (_, i) => `LOG-${101 + i}`));

  // Replace only the original demo records; keep records created by the owner.
  db.workers = [...seed.workers, ...(db.workers || []).filter((w) => !seededWorkerIds.has(w.id))];
  db.machines = [...seed.machines, ...(db.machines || []).filter((m) => !seededMachineIds.has(m.id))];
  db.rawMaterials = [...seed.rawMaterials, ...(db.rawMaterials || []).filter((m) => !seededMaterialIds.has(m.id))];
  db.orders = [...seed.orders, ...(db.orders || []).filter((o) => !seededOrderIds.has(o.id))];
  db.tasks = [...seed.tasks, ...(db.tasks || []).filter((t) => !seededTaskIds.has(t.id))];
  db.pickLogs = [...seed.pickLogs, ...(db.pickLogs || []).filter((log) => !seededLogIds.has(log.id))];
  db.demoDataRevision = 3;
  return true;
}

export async function initDb(token) {
  accessToken = token;
  const result = await bridge("getDb");
  if (result.data) {
    cache = result.data;
    const migrated = migrateDemoData(cache);
    const changed = reconcileMaterialAssignments(cache);
    if (migrated || changed) await bridge("saveDb", cache);
    return;
  }
  cache = createSeedData();
  delete cache.owner?.password;
  cache.supervisors = (cache.supervisors || []).filter((s) => !s.password);
  reconcileMaterialAssignments(cache);
  await bridge("saveDb", cache);
}

export function loadDb() {
  return cache ? structuredClone(cache) : createSeedData();
}

export function saveDb(db) {
  if (!cache) throw new Error("Database is not initialized");
  cache = structuredClone(db);
  queue = queue.then(() => bridge("saveDb", cache));
  pending = queue;
  queue = queue.catch((e) => console.error("SAVE TO SUPABASE FAILED:", e.message));
}

export const flushDb = () => pending || Promise.resolve();
