// Real Gemini API + Function/Tool Calling Copilot (uses built-in Node 22 fetch — zero extra packages)
import { computeSmartPayroll, runAgenticCopilot } from './multiAgent.js';
import { computeSalesAndProfit, computeMaintenanceStatus } from './automationAgents.js';

const TOOL_DECLARATIONS = [
  {
    name: 'get_worker_payroll',
    description: 'Returns live worker payroll data including picks, base salary, bonuses, night incentives, advances, paid, pending, and individual shift logs.',
    parameters: {
      type: 'OBJECT',
      properties: {
        workerName: { type: 'STRING', description: 'Optional worker name filter (partial match).' },
        shift: { type: 'STRING', description: 'Optional shift filter: Day or Night.' }
      }
    }
  },
  {
    name: 'get_orders_and_profits',
    description: 'Returns revenue, material cost, labor, overhead, net profit, and margin % for all orders/buyers.',
    parameters: {
      type: 'OBJECT',
      properties: {
        period: { type: 'STRING', description: 'all, week, or month' }
      }
    }
  },
  {
    name: 'get_machine_maintenance',
    description: 'Returns machine health scores, average picks, downtime, and maintenance status based on 180k Day / 190k Night pick limits.'
  },
  {
    name: 'get_raw_materials',
    description: 'Returns raw material stock ledger: bought kg, assigned kg, left kg, and cost per kg.'
  },
  {
    name: 'get_workers_and_supervisors',
    description: 'Returns the full list of all factory workers (name, skill level, preferred loom, advance balance) and supervisors (name, shift, login email).'
  }
];

function executeTool(name, args, db) {
  if (name === 'get_worker_payroll') {
    const payroll = computeSmartPayroll(db);
    let workers = payroll.workers;
    if (args?.workerName) {
      const q = String(args.workerName).toLowerCase();
      workers = workers.filter((w) => w.workerName.toLowerCase().includes(q));
    }
    if (args?.shift) {
      const sh = String(args.shift).toLowerCase();
      workers = workers.map((w) => ({
        ...w,
        logs: w.logs.filter((l) => l.shift.toLowerCase() === sh)
      }));
    }
    return { totalNetPayable: payroll.totalNetPayable, workers };
  }
  if (name === 'get_orders_and_profits') {
    return computeSalesAndProfit(db, args?.period || 'all');
  }
  if (name === 'get_machine_maintenance') {
    return computeMaintenanceStatus(db);
  }
  if (name === 'get_raw_materials') {
    return db.rawMaterials.map((r) => ({ ...r, leftKg: Math.max(0, r.boughtKg - r.assignedKg) }));
  }
  if (name === 'get_workers_and_supervisors') {
    return {
      workers: db.workers.map((w) => ({ name: w.name, skillLevel: w.skillLevel, preferredMachine: w.preferredMachine, advanceBalance: w.advanceBalance })),
      supervisors: db.supervisors.map((s) => ({ name: s.name, shift: s.shift, email: s.email }))
    };
  }
  return { error: `Unknown tool: ${name}` };
}

export async function runGeminiCopilot(question, db) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const fallback = runAgenticCopilot(question, db);
    return {
      ...fallback,
      mode: 'local-fallback',
      queryPlan: ['GEMINI_API_KEY not set — using local analytics engine', ...(fallback.queryPlan || [])]
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const contents = [{ role: 'user', parts: [{ text: question }] }];
  const usedTools = [];

  try {
    for (let step = 0; step < 4; step++) {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: 'You are the VastraOS Executive Factory Copilot. Always call the provided database tools to inspect live textile factory data before answering. Be concise, cite exact numbers in ₹ and picks/meters, and compare clearly.'
              }
            ]
          },
          tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
          contents
        })
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`Gemini API HTTP ${res.status}: ${errBody.slice(0, 140)}`);
      }
      const data = await res.json();
      const candidate = data.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      contents.push({ role: 'model', parts });

      const calls = parts.filter((p) => p.functionCall);
      if (calls.length === 0) {
        const text = parts.map((p) => p.text || '').join('\n').trim();
        const fallbackVisuals = runAgenticCopilot(question, db);
        return {
          mode: 'gemini-tool-calling',
          queryPlan: usedTools.length > 0 ? usedTools.map((t) => `Tool: ${t}`) : ['Gemini direct synthesis'],
          answer: text || fallbackVisuals.answer,
          chartType: fallbackVisuals.chartType,
          chartTitle: fallbackVisuals.chartTitle,
          chartData: fallbackVisuals.chartData,
          highlightMachines: fallbackVisuals.highlightMachines || []
        };
      }

      const responseParts = calls.map((c) => {
        const { name, args } = c.functionCall;
        usedTools.push(name);
        const result = executeTool(name, args || {}, db);
        return { functionResponse: { name, response: { result } } };
      });
      contents.push({ role: 'user', parts: responseParts });
    }
  } catch (err) {
    const fallback = runAgenticCopilot(question, db);
    return {
      ...fallback,
      mode: 'fallback-error',
      queryPlan: [`Gemini error (${err.message}) — fell back to local engine`, ...(fallback.queryPlan || [])]
    };
  }

  return runAgenticCopilot(question, db);
}
