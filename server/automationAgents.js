// AI Automation Agents: Order Feasibility, Sales/Profit per Task, and Maintenance Predictor

export function evaluateOrderFeasibility(input, db) {
  const meters = Number(input.meters) || 0;
  const gsm = Number(input.gsm) || 140;
  const width = Number(input.width) || 58;
  const pricePerMeter = Number(input.pricePerMeter) || 120;
  const deadline = input.deadline || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

  // Raw material calculation: GSM * width(m) * meters / 1000 * 1.05 wastage
  const widthM = width * 0.0254;
  const requiredKg = Math.ceil(((gsm * widthM) / 1000) * meters * 1.05);

  const totalLeftKg = db.rawMaterials.reduce((s, r) => s + Math.max(0, r.boughtKg - r.assignedKg), 0);
  const avgCostPerKg =
    db.rawMaterials.reduce((s, r) => s + r.costPerKg, 0) / Math.max(db.rawMaterials.length, 1);

  // Capacity calculation: active orders + daily capacity (approx 3,600 meters/day across running looms)
  const activeMeters = db.orders
    .filter((o) => o.status === 'in-progress')
    .reduce((s, o) => s + o.meters, 0);
  const daysUntilDeadline = Math.max(
    1,
    Math.ceil((new Date(deadline) - new Date()) / 86400000)
  );
  const daysNeeded = Math.ceil((activeMeters + meters) / 3600);

  const materialCost = Math.round(requiredKg * avgCostPerKg);
  const laborCost = Math.round(meters * 14);
  const revenue = Math.round(meters * pricePerMeter);
  const estProfit = revenue - materialCost - laborCost;
  const marginPct = revenue > 0 ? Number(((estProfit / revenue) * 100).toFixed(1)) : 0;

  let verdict = 'ACCEPT';
  const reasons = [];

  if (requiredKg > totalLeftKg) {
    verdict = 'DO NOT TAKE';
    reasons.push(`Raw material short by ${(requiredKg - totalLeftKg).toLocaleString('en-IN')} kg (Need ${requiredKg} kg, Left ${totalLeftKg} kg).`);
  } else {
    reasons.push(`Raw material OK (${totalLeftKg.toLocaleString('en-IN')} kg left vs ${requiredKg} kg needed).`);
  }

  if (daysNeeded > daysUntilDeadline) {
    verdict = verdict === 'DO NOT TAKE' ? 'DO NOT TAKE' : 'RISK';
    reasons.push(`Deadline tight: Need ~${daysNeeded} days with current queue, only ${daysUntilDeadline} days left.`);
  } else {
    reasons.push(`Schedule OK: ~${daysNeeded} days required vs ${daysUntilDeadline} days available.`);
  }

  if (marginPct < 10) {
    verdict = verdict === 'ACCEPT' ? 'RISK' : verdict;
    reasons.push(`Low margin warning (${marginPct}%). Consider raising price/meter.`);
  }

  return {
    verdict,
    requiredKg,
    totalLeftKg,
    daysNeeded,
    daysUntilDeadline,
    revenue,
    materialCost,
    laborCost,
    estProfit,
    marginPct,
    reasons
  };
}

export function computeSalesAndProfit(db, period = 'all') {
  const now = new Date('2026-12-28');
  const orderProfits = db.orders.map((o) => {
    const rm = db.rawMaterials.find((r) => r.id === o.materialId) || db.rawMaterials[0];
    const costPerKg = rm ? rm.costPerKg : 290;
    const revenue = Math.round(o.meters * o.pricePerMeter);
    const materialCost = Math.round((o.requiredKg || 0) * costPerKg);
    const laborCost = Math.round(o.meters * 14);
    const overhead = Math.round(o.meters * 6 * (o.gsm / 140));
    const totalCost = materialCost + laborCost + overhead;
    const profit = revenue - totalCost;
    const marginPct = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0;

    return {
      orderId: o.id,
      buyer: o.buyer,
      fabric: o.fabric,
      meters: o.meters,
      gsm: o.gsm,
      pricePerMeter: o.pricePerMeter,
      status: o.status,
      date: o.completedDate || o.deadline,
      revenue,
      materialCost,
      laborCost,
      overhead,
      totalCost,
      profit,
      marginPct
    };
  });

  const filtered = orderProfits.filter((o) => {
    if (period === 'all') return true;
    const diffDays = Math.abs((now - new Date(o.date)) / 86400000);
    if (period === 'week') return diffDays <= 7;
    if (period === 'month') return diffDays <= 30;
    return true;
  });

  return {
    period,
    totalRevenue: filtered.reduce((s, o) => s + o.revenue, 0),
    totalCost: filtered.reduce((s, o) => s + o.totalCost, 0),
    totalProfit: filtered.reduce((s, o) => s + o.profit, 0),
    orders: filtered
  };
}

export function computeMaintenanceStatus(db) {
  const DAY_LIMIT = 180000;
  const NIGHT_LIMIT = 190000;

  return db.machines.map((m) => {
    // Maintenance reflects recent operating condition, not the entire historical lifetime.
    const logs = db.pickLogs
      .filter((l) => l.machineId === m.id)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)))
      .slice(0, 10);
    const belowLimitLogs = logs.filter((l) => Number(l.picks) < (l.shift === 'Night' ? NIGHT_LIMIT : DAY_LIMIT));
    const avgPicks = logs.length ? Math.round(logs.reduce((s, l) => s + Number(l.picks || 0), 0) / logs.length) : 0;
    const avgDowntime = logs.length ? Math.round(logs.reduce((s, l) => s + Number(l.downtimeMin || 0), 0) / logs.length) : 0;
    const belowCount = belowLimitLogs.length;
    let status = 'Healthy';
    let recommendation = 'Recent output is within operating limits. Continue routine preventive maintenance.';
    if (belowCount >= 6 || (belowCount >= 4 && avgDowntime >= 40)) {
      status = 'Maintenance Required';
      recommendation = `Recent performance: ${belowCount}/${logs.length} shifts below the ${DAY_LIMIT.toLocaleString('en-IN')} Day / ${NIGHT_LIMIT.toLocaleString('en-IN')} Night limit, with ${avgDowntime} min average downtime. Inspect bearings, reed beam and weft tension.`;
    } else if (belowCount >= 2 || avgDowntime >= 30) {
      status = 'Check Machine';
      recommendation = `Monitor closely: ${belowCount}/${logs.length} recent shifts below limit and ${avgDowntime} min average downtime.`;
    }
    return {
      machineId: m.id,
      machineName: m.name,
      type: m.type,
      healthScore: m.healthScore,
      shiftsLogged: logs.length,
      belowLimitCount: belowCount,
      avgPicks,
      avgDowntime,
      dayLimit: DAY_LIMIT,
      nightLimit: NIGHT_LIMIT,
      maintenanceStatus: status,
      recommendation
    };
  });
}
