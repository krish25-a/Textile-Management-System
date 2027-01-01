// AI "Shadow Owner" — Decision Memory, Purchase Guard, Task Priority Ranker & Worker Performance Engine

export function evaluatePurchasePrice(input, db) {
  const costPerKg = Number(input.costPerKg) || 0;
  const boughtKg = Number(input.boughtKg) || 0;
  const name = String(input.name || 'Raw Material').trim();

  const sameItems = db.rawMaterials.filter(
    (r) => r.name.toLowerCase().includes(name.split(' ')[0].toLowerCase())
  );
  const pool = sameItems.length > 0 ? sameItems : db.rawMaterials;
  const avgPrice = pool.length > 0
    ? Math.round(pool.reduce((s, r) => s + r.costPerKg, 0) / pool.length)
    : 290;

  const diffPerKg = costPerKg - avgPrice;
  const pctDiff = avgPrice > 0 ? Number(((diffPerKg / avgPrice) * 100).toFixed(1)) : 0;
  const extraSpend = Math.round(diffPerKg * boughtKg);

  let verdict = 'APPROVE';
  let message = `Good price: ₹${costPerKg}/kg is ${diffPerKg <= 0 ? 'at or below' : 'within'} historical average (₹${avgPrice}/kg).`;
  if (pctDiff >= 8) {
    verdict = 'DO NOT PURCHASE';
    message = `Overpriced by ₹${diffPerKg}/kg (+${pctDiff}% above ₹${avgPrice}/kg avg). Buying ${boughtKg} kg wastes ₹${extraSpend.toLocaleString('en-IN')}. Negotiate or try another supplier.`;
  } else if (pctDiff >= 3) {
    verdict = 'NEGOTIATE';
    message = `Slightly high: ₹${diffPerKg}/kg (+${pctDiff}% above avg ₹${avgPrice}/kg). Try pushing below ₹${avgPrice + 5}/kg.`;
  }

  return { verdict, avgPrice, costPerKg, diffPerKg, pctDiff, extraSpend, message };
}

export function computeShadowOwnerInsights(db) {
  const now = new Date('2026-12-28');
  const dayBase = db.settings?.dayBasePicks ?? 180000;
  const nightBase = db.settings?.nightBasePicks ?? 190000;

  // 1. Task Priority Ranker (Profit + Deadline Urgency + Pending Meters)
  const taskPriorities = db.tasks
    .filter((t) => t.status !== 'ended')
    .map((t) => {
      const order = db.orders.find((o) => o.id === t.orderId);
      const pendingMeters = Math.max(0, t.targetMeters - t.completedMeters);
      const revenue = order ? order.meters * order.pricePerMeter : 0;
      const matCost = order ? (order.requiredKg || 0) * 290 : 0;
      const estProfit = Math.round(revenue - matCost - (order?.meters || 0) * 20);
      const daysLeft = order ? Math.max(1, Math.ceil((new Date(order.deadline) - now) / 86400000)) : 14;
      const urgencyScore = Math.max(10, Math.min(50, Math.round(60 - daysLeft * 2)));
      const profitScore = Math.max(10, Math.min(50, Math.round(estProfit / 15000)));
      const priorityScore = Math.min(100, urgencyScore + profitScore);

      return {
        taskId: t.id,
        orderId: t.orderId,
        title: t.title,
        machineId: t.machineId,
        status: t.status,
        pendingMeters,
        estProfit,
        daysLeft,
        priorityScore,
        recommendation:
          daysLeft <= 10
            ? 'Complete FIRST — tight deadline & high profit impact.'
            : estProfit >= 300000
            ? 'High-margin order — prioritize after urgent deadlines.'
            : 'Normal queue priority.'
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  // 2. Worker Performance Rating & Retain / Monitor / Replace Advisor
  const workerRatings = db.workers.map((w) => {
    const logs = db.pickLogs.filter(
      (l) => l.workerId === w.id || l.workerName.toLowerCase() === w.name.toLowerCase()
    );
    if (logs.length === 0) {
      return {
        workerId: w.id,
        workerName: w.name,
        skillLevel: w.skillLevel,
        shifts: 0,
        avgPct: 0,
        avgDowntime: 0,
        score: 50,
        decision: 'MONITOR',
        reason: 'No shift logs recorded yet. Assign a trial shift to evaluate.'
      };
    }
    const avgPct = Math.round(
      logs.reduce((s, l) => {
        const base = l.shift === 'Night' ? nightBase : dayBase;
        return s + (l.picks / base) * 100;
      }, 0) / logs.length
    );
    const avgDowntime = Math.round(logs.reduce((s, l) => s + l.downtimeMin, 0) / logs.length);
    const score = Math.max(10, Math.min(100, Math.round(avgPct * 0.85 - avgDowntime * 0.35 + 15)));

    let decision = 'RETAIN & REWARD';
    let reason = `Consistently hits ${avgPct}% of shift base with low downtime (${avgDowntime} min avg).`;
    if (score < 60) {
      decision = 'CONSIDER REPLACING';
      reason = `Underperforming: ${avgPct}% of base target & ${avgDowntime} min avg downtime across ${logs.length} shift(s).`;
    } else if (score < 80) {
      decision = 'MONITOR / TRAIN';
      reason = `Moderate output (${avgPct}% of base, ${avgDowntime} min downtime). Pair with senior operator or check loom.`;
    }

    return {
      workerId: w.id,
      workerName: w.name,
      skillLevel: w.skillLevel,
      shifts: logs.length,
      avgPct,
      avgDowntime,
      score,
      decision,
      reason
    };
  }).sort((a, b) => b.score - a.score);

  // 3. Decision Memory Ledger
  const memory = [
    ...(db.decisionMemory || []),
    {
      id: 'MEM-DEFAULT-1',
      date: '2026-12-28',
      category: 'Order',
      decision: 'Completed Order 1 (Arvind Retail, 20,000m)',
      predicted: '₹4,20,000 est. profit',
      actual: 'Tracked live in Sales & Profit ledger',
      outcome: 'ON TRACK'
    },
    {
      id: 'MEM-DEFAULT-2',
      date: '2026-12-28',
      category: 'Maintenance',
      decision: 'Loom 4 Night shifts below 190,000 picks',
      predicted: 'Lost ~1,40,000 picks if unserviced',
      actual: 'Pending Owner service approval',
      outcome: 'AT RISK'
    }
  ];

  return {
    topTask: taskPriorities[0] || null,
    taskPriorities,
    workerRatings,
    memory: memory.slice(0, 12)
  };
}
