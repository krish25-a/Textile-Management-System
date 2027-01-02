import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'vastra-v2-db.json');

try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch { /* read-only host */ }

function createSeedData() {
  return {
    owner: { id: 'owner', name: 'Factory Owner', email: 'owner@vastra.local', password: 'owner123', role: 'owner' },
    supervisors: [
      { id: 'sup-1', name: 'Rajesh Sharma', email: 'rajesh@vastra.local', password: 'sup123', shift: 'Day', phone: '+91 98250 11201', active: true, createdAt: '2026-12-01' },
      { id: 'sup-2', name: 'Vikram Singh', email: 'vikram@vastra.local', password: 'sup456', shift: 'Night', phone: '+91 98250 11202', active: true, createdAt: '2026-12-05' }
    ],
    workers: [
      { id: 'wrk-1', name: 'Ramesh Patel', skillLevel: 'Senior', phone: '+91 98791 40101', preferredMachine: 'Loom 1', advanceBalance: 1500, active: true },
      { id: 'wrk-2', name: 'Suresh Verma', skillLevel: 'Senior', phone: '+91 98791 40102', preferredMachine: 'Loom 2', advanceBalance: 500, active: true },
      { id: 'wrk-3', name: 'Mahesh Yadav', skillLevel: 'Mid', phone: '+91 98791 40103', preferredMachine: 'Loom 4', advanceBalance: 1000, active: true },
      { id: 'wrk-4', name: 'Karan Nair', skillLevel: 'Senior', phone: '+91 98791 40104', preferredMachine: 'Loom 5', advanceBalance: 0, active: true },
      { id: 'wrk-5', name: 'Ajay Chauhan', skillLevel: 'Mid', phone: '+91 98791 40105', preferredMachine: 'Loom 3', advanceBalance: 800, active: true },
      { id: 'wrk-6', name: 'Deepak Joshi', skillLevel: 'Junior', phone: '+91 98791 40106', preferredMachine: 'Loom 6', advanceBalance: 0, active: true }
    ],
    machines: [
      { id: 'Loom 1', name: 'Airjet Loom 1', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 96, row: 0, col: 0 },
      { id: 'Loom 2', name: 'Airjet Loom 2', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'running', healthScore: 92, row: 0, col: 1 },
      { id: 'Loom 3', name: 'Rapier Loom 3', type: 'Rapier', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.85, status: 'running', healthScore: 89, row: 0, col: 2 },
      { id: 'Loom 4', name: 'Airjet Loom 4', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'alert', healthScore: 61, row: 1, col: 0 },
      { id: 'Loom 5', name: 'Rapier Loom 5', type: 'Rapier', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.85, status: 'running', healthScore: 94, row: 1, col: 1 },
      { id: 'Loom 6', name: 'Airjet Loom 6', type: 'Airjet', maxPicksPerShift: 195000, targetPicks: 180000, dayLimit: 180000, nightLimit: 190000, ratePer1000Picks: 0.90, status: 'idle', healthScore: 84, row: 1, col: 2 }
    ],
    rawMaterials: [
      { id: 'RM-1', name: '40s Combed Cotton Yarn', date: '2026-12-20', boughtKg: 4200, assignedKg: 2600, costPerKg: 315, supplier: 'Vardhman Spinning' },
      { id: 'RM-2', name: '30s Carded Cotton Yarn', date: '2026-12-22', boughtKg: 3500, assignedKg: 1800, costPerKg: 270, supplier: 'Trident Yarns' },
      { id: 'RM-3', name: '20s Open-End Cotton Yarn', date: '2026-12-25', boughtKg: 2400, assignedKg: 900, costPerKg: 225, supplier: 'Nitin Spinners' }
    ],
    orders: [
      { id: 'Order 1', buyer: 'Arvind Retail', fabric: 'Cotton Poplin', meters: 20000, gsm: 140, width: 58, pricePerMeter: 118, deadline: '2027-01-10', materialId: 'RM-1', requiredKg: 2600, status: 'completed', completedDate: '2026-12-28', verdict: 'ACCEPT' },
      { id: 'Order 2', buyer: 'Shahi Exports', fabric: 'Oxford Shirting', meters: 14000, gsm: 150, width: 58, pricePerMeter: 126, deadline: '2027-01-15', materialId: 'RM-2', requiredKg: 1800, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' },
      { id: 'Order 3', buyer: 'Raymond Workwear', fabric: 'Twill Canvas', meters: 8000, gsm: 180, width: 60, pricePerMeter: 152, deadline: '2027-01-18', materialId: 'RM-3', requiredKg: 900, status: 'in-progress', completedDate: null, verdict: 'ACCEPT' }
    ],
    tasks: [
      { id: 'Task 1', orderId: 'Order 1', title: 'Arvind Retail — Cotton Poplin', machineId: 'Loom 1', targetMeters: 20000, completedMeters: 20000, status: 'ended', startedAt: '2026-12-18', endedAt: '2026-12-28' },
      { id: 'Task 2', orderId: 'Order 2', title: 'Shahi Exports — Oxford Shirting', machineId: 'Loom 2', targetMeters: 14000, completedMeters: 6250, status: 'active', startedAt: '2026-12-24', endedAt: null },
      { id: 'Task 3', orderId: 'Order 3', title: 'Raymond Workwear — Twill Canvas', machineId: 'Loom 3', targetMeters: 8000, completedMeters: 2900, status: 'active', startedAt: '2026-12-26', endedAt: null }
    ],
    pickLogs: [
      { id: 'LOG-101', date: '2026-12-28', shift: 'Day', machineId: 'Loom 1', workerId: 'wrk-1', workerName: 'Ramesh Patel', supervisorName: 'Rajesh Sharma', picks: 186000, downtimeMin: 12, notes: 'Above day limit' },
      { id: 'LOG-102', date: '2026-12-28', shift: 'Day', machineId: 'Loom 2', workerId: 'wrk-2', workerName: 'Suresh Verma', supervisorName: 'Rajesh Sharma', picks: 176000, downtimeMin: 20, notes: 'Normal shift' },
      { id: 'LOG-103', date: '2026-12-28', shift: 'Day', machineId: 'Loom 3', workerId: 'wrk-5', workerName: 'Ajay Chauhan', supervisorName: 'Rajesh Sharma', picks: 182000, downtimeMin: 14, notes: 'Steady picks' },
      { id: 'LOG-104', date: '2026-12-28', shift: 'Night', machineId: 'Loom 4', workerId: 'wrk-3', workerName: 'Mahesh Yadav', supervisorName: 'Vikram Singh', picks: 118000, downtimeMin: 75, notes: 'Weft tension drops' },
      { id: 'LOG-105', date: '2026-12-28', shift: 'Night', machineId: 'Loom 5', workerId: 'wrk-4', workerName: 'Karan Nair', supervisorName: 'Vikram Singh', picks: 192000, downtimeMin: 10, notes: 'Strong night run' },
      { id: 'LOG-106', date: '2026-12-27', shift: 'Day', machineId: 'Loom 1', workerId: 'wrk-1', workerName: 'Ramesh Patel', supervisorName: 'Rajesh Sharma', picks: 184000, downtimeMin: 15, notes: 'Full shift' },
      { id: 'LOG-107', date: '2026-12-27', shift: 'Day', machineId: 'Loom 2', workerId: 'wrk-2', workerName: 'Suresh Verma', supervisorName: 'Rajesh Sharma', picks: 181000, downtimeMin: 18, notes: 'Cone change' },
      { id: 'LOG-108', date: '2026-12-27', shift: 'Night', machineId: 'Loom 4', workerId: 'wrk-3', workerName: 'Mahesh Yadav', supervisorName: 'Vikram Singh', picks: 122000, downtimeMin: 60, notes: 'Repeated stops' },
      { id: 'LOG-109', date: '2026-12-27', shift: 'Night', machineId: 'Loom 5', workerId: 'wrk-4', workerName: 'Karan Nair', supervisorName: 'Vikram Singh', picks: 191000, downtimeMin: 14, notes: 'Normal run' }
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

export async function initDb(token) {
  accessToken = token;
  const result = await bridge("getDb");
  if (result.data) {
    cache = result.data;
    const changed = reconcileMaterialAssignments(cache);
    if (changed) await bridge("saveDb", cache);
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
