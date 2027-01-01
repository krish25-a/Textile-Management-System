// Smart Costing, Forecasting, Defect Root-Cause & Copilot AI Engines

export function computeOrderCosting(input, db) {
  const {
    gsm = 150,
    width = 58,
    qtyMeters = 5000,
    yarnType = '40s Combed Cotton',
    shade = 'Medium',
    targetMarginPct = 20,
    customerTargetPrice = null
  } = input;

  // Map yarn base price from live inventory
  const yarnMatch = db.inventory.find(
    (i) => i.category === 'Yarn' && i.name.toLowerCase().includes(yarnType.split(' ')[0].toLowerCase())
  );
  const yarnRatePerKg = yarnMatch ? yarnMatch.unitPrice : 310;

  // Fabric weight per meter in kg: GSM * width(m) / 1000
  const widthMeters = Number(width) * 0.0254;
  const kgPerMeter = (Number(gsm) * widthMeters) / 1000;

  // Historical wastage adjustment from completed/active orders
  const avgHistWastage =
    db.orders.reduce((sum, o) => sum + (o.wastagePct || 3.5), 0) / Math.max(db.orders.length, 1);
  const shadeMultiplier =
    shade.toLowerCase().includes('dark') || shade.toLowerCase().includes('navy') || shade.toLowerCase().includes('indigo')
      ? 1.18
      : shade.toLowerCase().includes('white') || shade.toLowerCase().includes('ivory')
      ? 0.92
      : 1.05;

  const qtyFactor = qtyMeters >= 8000 ? 0.94 : qtyMeters <= 2000 ? 1.12 : 1.0;
  const predictedWastagePct = Number((avgHistWastage * (qtyMeters <= 2000 ? 1.2 : 0.95) + (shadeMultiplier > 1.1 ? 0.5 : 0)).toFixed(1));

  const rawYarnKg = kgPerMeter * qtyMeters * (1 + predictedWastagePct / 100);
  const yarnCostPerMeter = (rawYarnKg * yarnRatePerKg) / qtyMeters;
  const weavingCostPerMeter = (24 + gsm * 0.09) * qtyFactor;
  const dyeingCostPerMeter = (18 + kgPerMeter * 82) * shadeMultiplier * qtyFactor;
  const overheadPerMeter = 12 * qtyFactor;

  const totalCostPerMeter = Number(
    (yarnCostPerMeter + weavingCostPerMeter + dyeingCostPerMeter + overheadPerMeter).toFixed(2)
  );
  const recommendedPrice = Number((totalCostPerMeter / (1 - targetMarginPct / 100)).toFixed(2));
  const totalOrderValue = Math.round(recommendedPrice * qtyMeters);
  const expectedProfit = Math.round((recommendedPrice - totalCostPerMeter) * qtyMeters);

  // Estimate lead days from current active queue
  const activeWeavingLoad = db.orders.filter((o) => o.status === 'weaving' || o.status === 'at-risk').length;
  const leadDays = Math.max(5, Math.round(qtyMeters / 850 + activeWeavingLoad * 1.4));

  let priceStatus = 'optimal';
  let advisory = `Recommended quote yields ${targetMarginPct}% gross margin with ${predictedWastagePct}% AI wastage buffer.`;
  if (customerTargetPrice) {
    const actualMargin = ((customerTargetPrice - totalCostPerMeter) / customerTargetPrice) * 100;
    if (actualMargin < 8) {
      priceStatus = 'risk';
      advisory = `Warning: Target ₹${customerTargetPrice}/m yields only ${actualMargin.toFixed(1)}% margin (below 8% floor). Counter at ₹${recommendedPrice}/m.`;
    } else if (actualMargin < targetMarginPct) {
      priceStatus = 'tight';
      advisory = `Tight margin (${actualMargin.toFixed(1)}%). Negotiate higher volume (>8,000m) to cut changeover cost.`;
    } else {
      priceStatus = 'healthy';
      advisory = `Strong margin: ₹${customerTargetPrice}/m delivers ${actualMargin.toFixed(1)}% gross margin.`;
    }
  }

  return {
    yarnRatePerKg,
    kgPerMeter: Number(kgPerMeter.toFixed(3)),
    rawYarnKg: Math.round(rawYarnKg),
    predictedWastagePct,
    breakdown: {
      yarn: Number(yarnCostPerMeter.toFixed(2)),
      weaving: Number(weavingCostPerMeter.toFixed(2)),
      dyeing: Number(dyeingCostPerMeter.toFixed(2)),
      overhead: Number(overheadPerMeter.toFixed(2))
    },
    totalCostPerMeter,
    recommendedPrice,
    totalOrderValue,
    expectedProfit,
    leadDays,
    priceStatus,
    advisory
  };
}

export function computeMaterialForecast(db) {
  return db.inventory.map((item) => {
    const daysRemaining = Math.floor(item.stockKg / Math.max(item.avgDailyUse, 1));
    const demand30d = Math.round(item.avgDailyUse * 30 * 1.06);
    const demand60d = Math.round(item.avgDailyUse * 60 * 1.09);
    const projectedShortfall30d = Math.max(0, demand30d - item.stockKg);
    const recommendedOrderKg = projectedShortfall30d > 0 ? Math.ceil(projectedShortfall30d / 100) * 100 : 0;

    let urgency = 'healthy';
    if (daysRemaining <= item.leadDays + 2) urgency = 'critical';
    else if (daysRemaining <= item.leadDays + 7 || item.stockKg <= item.reorderPoint) urgency = 'warning';

    return {
      ...item,
      daysRemaining,
      demand30d,
      demand60d,
      projectedShortfall30d,
      recommendedOrderKg,
      urgency
    };
  });
}

export function computeRootCausePatterns(db) {
  const byMachine = {};
  const byShift = {};
  const byLot = {};
  const byType = {};

  for (const d of db.defects) {
    byMachine[d.machineId] = (byMachine[d.machineId] || 0) + 1;
    byShift[d.shift] = (byShift[d.shift] || 0) + 1;
    byLot[d.yarnLot] = (byLot[d.yarnLot] || 0) + 1;
    byType[d.type] = (byType[d.type] || 0) + 1;
  }

  const total = Math.max(db.defects.length, 1);
  const topMachine = Object.entries(byMachine).sort((a, b) => b[1] - a[1])[0];
  const topShift = Object.entries(byShift).sort((a, b) => b[1] - a[1])[0];
  const topLot = Object.entries(byLot).sort((a, b) => b[1] - a[1])[0];
  const topType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0];

  const insights = [];
  if (topMachine && topMachine[1] >= 2) {
    const share = Math.round((topMachine[1] / total) * 100);
    insights.push({
      id: 'RC-1',
      severity: share >= 45 ? 'critical' : 'warning',
      title: `${topMachine[0]} accounts for ${share}% of all logged defects`,
      detail: `Primary defect is "${topType?.[0] || 'Oil Stain'}" concentrated on ${topShift?.[0] || 'Night'} shift with Yarn Lot ${topLot?.[0] || 'YL-40C-B4'}.`,
      recommendation: `Schedule reed-beam oil seal inspection on ${topMachine[0]} and quarantine remaining cones from Lot ${topLot?.[0]}.`
    });
  }
  if (topLot && topLot[1] >= 2) {
    insights.push({
      id: 'RC-2',
      severity: 'warning',
      title: `Yarn Lot ${topLot[0]} shows elevated defect correlation`,
      detail: `${topLot[1]} of ${total} defects trace back to this lot across inspection logs.`,
      recommendation: `Review supplier quality certificate and run tension calibration test before loading on additional looms.`
    });
  }

  return {
    totalDefects: db.defects.length,
    criticalCount: db.defects.filter((d) => d.severity === 'critical').length,
    byMachine: Object.entries(byMachine).map(([name, count]) => ({ name, count })),
    byType: Object.entries(byType).map(([name, count]) => ({ name, count })),
    byShift: Object.entries(byShift).map(([name, count]) => ({ name, count })),
    byLot: Object.entries(byLot).map(([name, count]) => ({ name, count })),
    insights
  };
}

export function classifyDefectSample(input) {
  const filename = (input.filename || '').toLowerCase();
  const note = (input.notes || '').toLowerCase();
  const combined = `${filename} ${note}`;

  if (combined.includes('oil') || combined.includes('stain') || combined.includes('grease')) {
    return { type: 'Oil Stain', severity: 'major', confidence: 93, action: 'Clean reed beam & isolate roll for spot wash.' };
  }
  if (combined.includes('hole') || combined.includes('tear') || combined.includes('snag')) {
    return { type: 'Hole', severity: 'critical', confidence: 95, action: 'Flag roll for cut-out segment before dyeing.' };
  }
  if (combined.includes('shade') || combined.includes('color') || combined.includes('dye')) {
    return { type: 'Color Shading', severity: 'minor', confidence: 88, action: 'Verify dye-vat pH & delta-E reading.' };
  }
  if (combined.includes('pick') || combined.includes('break') || combined.includes('weft')) {
    return { type: 'Broken Pick', severity: 'major', confidence: 90, action: 'Check weft feeder tension on assigned loom.' };
  }
  return {
    type: 'Slub',
    severity: 'minor',
    confidence: 87,
    action: 'Log against current yarn lot; monitor if count exceeds 2 per 100m.'
  };
}

export function answerCopilotQuery(question, db) {
  const q = (question || '').toLowerCase();
  const forecast = computeMaterialForecast(db);
  const rc = computeRootCausePatterns(db);

  if (q.includes('delay') || q.includes('risk') || q.includes('late') || q.includes('order')) {
    const atRisk = db.orders.filter((o) => o.status === 'at-risk' || o.wastagePct >= 5);
    if (atRisk.length > 0) {
      const o = atRisk[0];
      return {
        answer: `${atRisk.length} order(s) require immediate attention. Highest risk is **${o.id} (${o.buyer})** — ${o.fabric}, due **${o.dueDate}**. Progress is ${o.producedMeters}/${o.qtyMeters}m with wastage at **${o.wastagePct}%** (above 4% norm), currently on **${o.machineId}**.`,
        metrics: [
          { label: 'At-Risk Order', value: o.id },
          { label: 'Current Margin', value: `${o.marginPct}%` },
          { label: 'Wastage', value: `${o.wastagePct}%` }
        ],
        suggestion: 'Reassign remaining meters from LM-04 to idle loom LM-03 to recover delivery schedule.'
      };
    }
  }

  if (q.includes('buy') || q.includes('stock') || q.includes('yarn') || q.includes('inventory') || q.includes('shortage') || q.includes('reorder')) {
    const urgent = forecast.filter((f) => f.urgency === 'critical' || f.urgency === 'warning');
    const listText = urgent
      .map((u) => `• **${u.name}**: ${u.stockKg} kg left (${u.daysRemaining} days cover, lead time ${u.leadDays}d) — reorder **${u.recommendedOrderKg || 800} kg**`)
      .join('\n');
    return {
      answer: urgent.length
        ? `${urgent.length} raw material(s) are near or below reorder threshold:\n${listText}`
        : 'All yarn, dye, and chemical stocks have healthy coverage above supplier lead times.',
      metrics: urgent.slice(0, 3).map((u) => ({ label: u.id, value: `${u.daysRemaining}d left` })),
      suggestion: 'Approve PO for 40s Combed Cotton first to protect ORD-1040, ORD-1041, and ORD-1043.'
    };
  }

  if (q.includes('defect') || q.includes('quality') || q.includes('loom') || q.includes('stain') || q.includes('lot')) {
    const top = rc.insights[0];
    return {
      answer: top
        ? `**Root-Cause Finding:** ${top.title}.\n${top.detail}\nTotal defects logged: **${rc.totalDefects}** (${rc.criticalCount} critical).`
        : `Currently ${rc.totalDefects} defects logged across active rolls.`,
      metrics: rc.byMachine.slice(0, 3).map((m) => ({ label: m.name, value: `${m.count} defects` })),
      suggestion: top?.recommendation || 'Continue monitoring roll inspection logs.'
    };
  }

  if (q.includes('margin') || q.includes('profit') || q.includes('cost') || q.includes('best')) {
    const sorted = [...db.orders].sort((a, b) => b.marginPct - a.marginPct);
    const best = sorted[0];
    const avgMargin = (db.orders.reduce((s, o) => s + o.marginPct, 0) / db.orders.length).toFixed(1);
    return {
      answer: `Average gross margin across ${db.orders.length} active orders is **${avgMargin}%**. Highest-margin order is **${best.id} (${best.buyer})** at **${best.marginPct}%** (quoted ₹${best.quotedPrice}/m vs actual cost ₹${best.actualCost}/m). Lowest is **${sorted[sorted.length - 1].id}** at **${sorted[sorted.length - 1].marginPct}%** due to elevated wastage.`,
      metrics: [
        { label: 'Avg Margin', value: `${avgMargin}%` },
        { label: 'Top Buyer', value: best.buyer },
        { label: 'Top Margin', value: `${best.marginPct}%` }
      ],
      suggestion: 'Use Smart Costing with a 20% target margin floor before confirming repeat orders.'
    };
  }

  const running = db.machines.filter((m) => m.status === 'running').length;
  const avgEff = Math.round(
    db.machines.filter((m) => m.efficiency > 0).reduce((s, m) => s + m.efficiency, 0) /
      Math.max(db.machines.filter((m) => m.efficiency > 0).length, 1)
  );
  return {
    answer: `Factory snapshot: **${running}/${db.machines.length}** machines running at **${avgEff}%** average efficiency. **${db.orders.length}** active orders, **${rc.totalDefects}** logged defects, and **${forecast.filter((f) => f.urgency !== 'healthy').length}** inventory reorder alerts.`,
    metrics: [
      { label: 'Running', value: `${running}/${db.machines.length}` },
      { label: 'Avg Efficiency', value: `${avgEff}%` },
      { label: 'Alerts', value: `${forecast.filter((f) => f.urgency === 'critical').length + rc.criticalCount}` }
    ],
    suggestion: 'Ask me about delayed orders, yarn shortages, defect root causes, or profit margins.'
  };
}
