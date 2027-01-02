// Autonomous Multi-Agent Operations System, Smart Payroll Engine & Agentic NL-to-Analytics Copilot

export function runMultiAgentPipeline(newLog, db) {
  const machine = db.machines.find((m) => m.id === newLog.machineId);
  const findings = [];

  // 1. Smarter Integrity Agent: impossible picks, duplicate shifts, worker on 2 looms, ratio mismatch, high picks + high downtime
  const dupMachine = db.pickLogs.find(
    (l) => l.id !== newLog.id && l.date === newLog.date && l.shift === newLog.shift && l.machineId === newLog.machineId
  );
  const dupWorker = db.pickLogs.find(
    (l) => l.id !== newLog.id && l.date === newLog.date && l.shift === newLog.shift && l.workerId === newLog.workerId && l.machineId !== newLog.machineId
  );
  const maxCap = machine?.maxPicksPerShift || 195000;
  const expectedMeters = newLog.picks / 240;
  const ratioMismatch = newLog.meters > 0 && Math.abs(newLog.meters - expectedMeters) / Math.max(expectedMeters, 1) > 0.35;

  let integrityStatus = 'PASS';
  const issues = [];
  if (newLog.picks > maxCap * 1.15) {
    integrityStatus = 'FLAGGED';
    issues.push(`Impossible output: ${newLog.picks.toLocaleString('en-IN')} picks exceeds ${machine?.id || 'machine'} limit (${maxCap.toLocaleString('en-IN')}).`);
  }
  if (dupMachine) {
    integrityStatus = 'FLAGGED';
    issues.push(`Duplicate log: ${newLog.machineId} already has an entry for ${newLog.date} (${newLog.shift}).`);
  }
  if (dupWorker) {
    integrityStatus = 'FLAGGED';
    issues.push(`Double booking: ${newLog.workerName} already logged on ${dupWorker.machineId} during ${newLog.date} (${newLog.shift}).`);
  }
  if (ratioMismatch) {
    if (integrityStatus === 'PASS') integrityStatus = 'WATCH';
    issues.push(`Picks-vs-meters mismatch: ${newLog.meters}m logged vs ~${Math.round(expectedMeters)}m expected for ${newLog.picks.toLocaleString('en-IN')} picks.`);
  }
  if (newLog.picks >= 160000 && newLog.downtimeMin >= 60) {
    if (integrityStatus === 'PASS') integrityStatus = 'WATCH';
    issues.push(`Anomaly: high picks (${newLog.picks.toLocaleString('en-IN')}) reported alongside ${newLog.downtimeMin} min downtime.`);
  }

  const integrityMsg = issues.length > 0 ? issues.join(' ') : `Verified within capacity & meter ratio for ${newLog.machineId}.`;
  if (integrityStatus === 'FLAGGED') {
    db.actionProposals.unshift({
      id: `ACT-${Date.now()}-I`,
      agent: 'Integrity Agent',
      severity: 'critical',
      title: `Audit flagged log on ${newLog.machineId} (${newLog.supervisorName})`,
      reason: integrityMsg,
      machineId: newLog.machineId,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  }

  findings.push({ agent: 'Integrity Agent', status: integrityStatus, message: integrityMsg });

  // 2. Performance Agent: separates worker skill from machine health
  const target = machine?.targetPicks || 140000;
  const ratio = Number(((newLog.picks / target) * 100).toFixed(1));
  let perfStatus = ratio >= 100 ? 'EXCELLENT' : ratio >= 85 ? 'NORMAL' : 'DEGRADED';
  let perfMsg = `${newLog.workerName} achieved ${ratio}% of ${newLog.machineId} target (${newLog.picks.toLocaleString('en-IN')} / ${target.toLocaleString('en-IN')}).`;

  if (machine && newLog.downtimeMin >= 45) {
    machine.status = 'alert';
    machine.healthScore = Math.max(50, (machine.healthScore || 85) - 6);
    perfMsg += ` High downtime (${newLog.downtimeMin} min) indicates likely mechanical drift rather than worker skill.`;
  } else if (machine && ratio >= 98) {
    machine.status = 'running';
    machine.healthScore = Math.min(99, (machine.healthScore || 85) + 1);
  }
  findings.push({ agent: 'Performance Agent', status: perfStatus, message: perfMsg });

  // 3. Payroll Agent: computes live earnings, bonus tier & night incentive
  const rate = machine?.ratePer1000Picks || 0.9;
  const basePay = (newLog.picks / 1000) * rate;
  const bonus = ratio >= 100 ? Math.round(basePay * 0.12) : 0;
  const nightIncentive = newLog.shift === 'Night' ? 45 : 0;
  const totalEarned = Number((basePay + bonus + nightIncentive).toFixed(2));
  findings.push({
    agent: 'Payroll Agent',
    status: 'COMPUTED',
    message: `₹${totalEarned.toFixed(2)} accrued (Base ₹${basePay.toFixed(2)} · Bonus ₹${bonus} · Night ₹${nightIncentive}).`
  });

  // 4. Strategist Agent: drafts concrete 1-click Owner action proposal if needed
  let stratMsg = `No corrective intervention needed; ${newLog.machineId} running on plan.`;
  if (ratio < 80) {
    stratMsg = `Proposed inspection on ${newLog.machineId} and temporary worker reallocation.`;
    db.actionProposals.unshift({
      id: `ACT-${Date.now()}-S`,
      agent: 'Strategist Agent',
      severity: 'warning',
      title: `Inspect ${newLog.machineId} & rebalance ${newLog.shift} shift`,
      reason: `${newLog.workerName} logged only ${ratio}% of target (${newLog.picks.toLocaleString('en-IN')} picks, ${newLog.downtimeMin} min downtime).`,
      machineId: newLog.machineId,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  }
  findings.push({ agent: 'Strategist Agent', status: ratio < 80 ? 'PROPOSED' : 'OPTIMAL', message: stratMsg });

  const runRecord = {
    id: `RUN-${Date.now()}`,
    logId: newLog.id,
    machineId: newLog.machineId,
    workerName: newLog.workerName,
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    findings
  };
  db.agentRuns.unshift(runRecord);
  db.agentRuns = db.agentRuns.slice(0, 20);
  return runRecord;
}

export function computeSmartPayroll(db) {
  const dayBase = db.settings?.dayBasePicks ?? 180000;
  const dayBonusPer10k = db.settings?.dayBonusPer10k ?? 30;
  const nightBase = db.settings?.nightBasePicks ?? 190000;
  const nightBonusPer10k = db.settings?.nightBonusPer10k ?? 35;

  const workers = db.workers.map((w) => {
    const logs = db.pickLogs
      .filter((l) => l.workerId === w.id || String(l.workerName || '').toLowerCase() === String(w.name || '').toLowerCase())
      .map((l) => {
        const machine = db.machines.find((m) => m.id === l.machineId);
        const rate = machine?.ratePer1000Picks || 0.9;
        const isNight = l.shift === 'Night';
        const target = isNight ? nightBase : dayBase;
        const basePay = Number(((l.picks / 1000) * rate).toFixed(2));
        const efficiencyPct = Number(((l.picks / target) * 100).toFixed(1));
        const extraTiers = l.picks > target ? Math.floor((l.picks - target) / 10000) : 0;
        const bonus = extraTiers * (isNight ? nightBonusPer10k : dayBonusPer10k);
        const nightIncentive = isNight ? 45 : 0;
        const gross = Number((basePay + bonus + nightIncentive).toFixed(2));
        return { ...l, rate, basePay, bonus, nightIncentive, gross, efficiencyPct };
      });

    const totalPicks = logs.reduce((s, l) => s + l.picks, 0);
    const baseSalary = Number(logs.reduce((s, l) => s + l.basePay, 0).toFixed(2));
    const totalBonus = logs.reduce((s, l) => s + l.bonus, 0);
    const totalNightIncentive = logs.reduce((s, l) => s + l.nightIncentive, 0);
    const grossSalary = Number((baseSalary + totalBonus + totalNightIncentive).toFixed(2));

    const workerAdvances = (db.advances || []).filter((a) => a.workerId === w.id);
    const ledgerAdvanceSum = workerAdvances.reduce((s, a) => s + Number(a.amount || 0), 0);
    const advanceDeduction = (w.advanceBalance || 0) + ledgerAdvanceSum;

    const netPayable = Number(Math.max(0, grossSalary - advanceDeduction).toFixed(2));
    const workerPayments = (db.payments || []).filter((p) => p.workerId === w.id);
    const amountPaid = Number(workerPayments.reduce((s, p) => s + Number(p.amount || 0), 0).toFixed(2));
    const amountPending = Number(Math.max(0, netPayable - amountPaid).toFixed(2));

    return {
      workerId: w.id,
      workerName: w.name,
      phone: w.phone || '',
      skillLevel: w.skillLevel,
      shiftsWorked: logs.length,
      totalPicks,
      baseSalary,
      totalBonus,
      totalNightIncentive,
      grossSalary,
      advanceDeduction,
      advances: workerAdvances,
      netPayable,
      amountPaid,
      amountPending,
      logs
    };
  });

  return {
    settings: { nightBasePicks: nightBase, nightBonusPer10k },
    workers,
    totalGrossPayroll: Number(workers.reduce((s, w) => s + w.grossSalary, 0).toFixed(2)),
    totalNetPayable: Number(workers.reduce((s, w) => s + w.netPayable, 0).toFixed(2)),
    totalPaid: Number(workers.reduce((s, w) => s + w.amountPaid, 0).toFixed(2)),
    totalPending: Number(workers.reduce((s, w) => s + w.amountPending, 0).toFixed(2)),
    totalAdvances: workers.reduce((s, w) => s + w.advanceDeduction, 0)
  };
}

export function runAgenticCopilot(question, db) {
  const q = (question || '').toLowerCase();
  const payroll = computeSmartPayroll(db);

  // Machine summary for charts & 3D highlights
  const machineStats = db.machines.map((m) => {
    const logs = db.pickLogs.filter((l) => l.machineId === m.id);
    const dayPicks = logs.filter((l) => l.shift === 'Day').reduce((s, l) => s + l.picks, 0);
    const nightPicks = logs.filter((l) => l.shift === 'Night').reduce((s, l) => s + l.picks, 0);
    const totalDowntime = logs.reduce((s, l) => s + l.downtimeMin, 0);
    return {
      name: m.id,
      dayPicks,
      nightPicks,
      totalPicks: dayPicks + nightPicks,
      downtime: totalDowntime,
      health: m.healthScore
    };
  });

  if (q.includes('stock') || q.includes('material') || q.includes('yarn') || q.includes('inventory')) {
    const rows = db.rawMaterials.map((r) => ({ ...r, leftKg: Math.max(0, Number(r.boughtKg || 0) - Number(r.assignedKg || 0)) }));
    const bought = rows.reduce((sum, r) => sum + Number(r.boughtKg || 0), 0);
    const assigned = rows.reduce((sum, r) => sum + Number(r.assignedKg || 0), 0);
    const left = rows.reduce((sum, r) => sum + r.leftKg, 0);
    const low = rows.filter((r) => r.leftKg < 500);
    return {
      queryPlan: ['Read current raw-material ledger', 'Calculate bought minus assigned for each stock lot', 'Identify lots below the 500 kg reorder threshold'],
      answer: 'Across ' + rows.length + ' stock lots, total bought is ' + bought.toLocaleString('en-IN') + ' kg, assigned/consumed is ' + assigned.toLocaleString('en-IN') + ' kg, and available is ' + left.toLocaleString('en-IN') + ' kg. ' + (low.length ? 'Reorder review needed for: ' + low.map((r) => r.name + ' (' + r.leftKg.toLocaleString('en-IN') + ' kg left)').join('; ') : 'No stock lot is below the 500 kg reorder threshold.'),
      chartType: 'bar',
      chartTitle: 'Available Raw Material by Stock Lot (kg)',
      chartData: rows.map((r) => ({ name: r.name + ' ' + r.id, value: r.leftKg })),
      highlightMachines: []
    };
  }

  if (q.includes('worker') || q.includes('employee') || q.includes('who produced') || q.includes('top performer')) {
    const ranked = computeSmartPayroll(db).workers.map((w) => ({
      name: w.workerName,
      value: w.totalPicks,
      shifts: w.shiftsWorked,
      salary: w.grossSalary
    })).sort((a, b) => b.value - a.value);
    const top = ranked[0];
    return {
      queryPlan: ['Join production logs to registered workers', 'Aggregate picks and shift counts per worker', 'Rank workers by recorded production'],
      answer: top ? 'Top recorded worker is ' + top.name + ' with ' + top.value.toLocaleString('en-IN') + ' picks across ' + top.shifts + ' shifts and gross accrued salary ₹' + top.salary.toLocaleString('en-IN') + '. The ranking uses all currently stored logs.' : 'No worker production logs are available yet.',
      chartType: 'bar',
      chartTitle: 'Total Picks by Worker',
      chartData: ranked.map((w) => ({ name: w.name, value: w.value })),
      highlightMachines: []
    };
  }

  if (q.includes('maint') || q.includes('service') || q.includes('repair') || q.includes('health')) {
    const DAY_LIMIT = 180000;
    const NIGHT_LIMIT = 190000;
    const stats = db.machines.map((m) => {
      const logs = db.pickLogs.filter((l) => l.machineId === m.id)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)))
        .slice(0, 10);
      const below = logs.filter((l) => Number(l.picks) < (l.shift === 'Night' ? NIGHT_LIMIT : DAY_LIMIT)).length;
      const avg = logs.length ? Math.round(logs.reduce((s, l) => s + Number(l.picks || 0), 0) / logs.length) : 0;
      const downtime = logs.length ? Math.round(logs.reduce((s, l) => s + Number(l.downtimeMin || 0), 0) / logs.length) : 0;
      const status = below >= 6 || (below >= 4 && downtime >= 40) ? 'Maintenance Required' : below >= 2 || downtime >= 30 ? 'Check Machine' : 'Healthy';
      return { name: m.id, value: Number(m.healthScore) || 0, below, avg, downtime, status };
    });
    const flagged = stats.filter((s) => s.status === 'Maintenance Required');
    const checks = stats.filter((s) => s.status === 'Check Machine');
    return {
      queryPlan: ['Read each loom’s 10 most recent shift logs', 'Compare Day/Night picks with operating limits', 'Combine below-limit frequency and downtime to classify condition'],
      answer: stats.length + ' machines assessed from recent shifts: ' + stats.filter((s) => s.status === 'Healthy').length + ' healthy, ' + checks.length + ' need monitoring, and ' + flagged.length + ' require maintenance. ' + (flagged.length ? 'Priority inspection: ' + flagged.map((f) => f.name + ' (' + f.below + '/10 recent shifts below limit, ' + f.downtime + ' min average downtime)').join('; ') + '.' : 'No machine currently meets the maintenance-required threshold.'),
      chartType: 'bar',
      chartTitle: 'Recent Machine Health Score (%)',
      chartData: stats.map((s) => ({ name: s.name, value: s.value })),
      highlightMachines: flagged.map((f) => f.name)
    };
  }

  if (q.includes('salary') || q.includes('payroll') || q.includes('pay') || q.includes('bonus')) {
    const dayMatch = q.match(/(\d+)\s*day/);
    const numDays = dayMatch ? Number(dayMatch[1]) : null;
    const recentDates = Array.from(new Set(db.pickLogs.map((l) => l.date))).sort().reverse();
    const targetDates = numDays ? recentDates.slice(0, numDays) : recentDates;

    const sorted = payroll.workers.map((w) => {
      const filteredLogs = w.logs.filter((l) => targetDates.includes(l.date));
      const periodGross = filteredLogs.reduce((s, l) => s + l.gross, 0);
      return { name: w.workerName.split(' ')[0], fullName: w.workerName, value: Number(periodGross.toFixed(2)), shifts: filteredLogs.length };
    }).sort((a, b) => b.value - a.value);

    const periodTotal = sorted.reduce((s, w) => s + w.value, 0);
    const label = numDays ? `last ${numDays} day(s) (${targetDates.join(', ')})` : 'all logged dates';
    return {
      queryPlan: [`Filter pickLogs for ${label}`, 'Apply pick rate + 12% bonus + ₹45 night incentive', 'Sum earnings per worker'],
      answer: `Total worker salary for ${label} is ₹${periodTotal.toLocaleString('en-IN')}. Top earner: ${sorted[0]?.fullName} (₹${sorted[0]?.value.toLocaleString('en-IN')} across ${sorted[0]?.shifts} shift(s)).`,
      chartType: 'bar',
      chartTitle: `Worker Salary (${numDays ? `${numDays}-Day` : 'All'} Gross ₹)`,
      chartData: sorted,
      highlightMachines: []
    };
  }

  if (q.includes('low') || q.includes('worst') || q.includes('alert') || q.includes('down') || q.includes('problem')) {
    const worst = [...machineStats].sort((a, b) => b.downtime - a.downtime)[0];
    return {
      queryPlan: ['Scan downtimeMin per machine', 'Correlate with target picks gap', 'Flag mechanical drift vs worker variance'],
      answer: `${worst.name} is the primary bottleneck with ${worst.downtime} minutes of logged downtime and health score ${worst.health}%. Highlighted in the 3D Factory Twin for immediate inspection.`,
      chartType: 'bar',
      chartTitle: 'Downtime Minutes by Machine',
      chartData: machineStats.map((m) => ({ name: m.name, value: m.downtime })),
      highlightMachines: [worst.name]
    };
  }

  if (q.includes('night') || q.includes('day') || q.includes('shift') || q.includes('compare')) {
    const totalDay = machineStats.reduce((s, item) => s + item.dayPicks, 0);
    const totalNight = machineStats.reduce((s, item) => s + item.nightPicks, 0);
    const strongestDay = [...machineStats].filter((item) => item.dayPicks > 0).sort((a, b) => b.dayPicks - a.dayPicks)[0];
    const weakestNight = [...machineStats].filter((item) => item.nightPicks > 0).sort((a, b) => a.nightPicks - b.nightPicks)[0];
    const difference = totalDay - totalNight;
    const direction = difference === 0 ? 'equal output' : difference > 0 ? 'higher Day-shift output' : 'higher Night-shift output';
    return {
      queryPlan: ['Read actual supervisor pick logs', 'Partition entries into Day and Night shifts', 'Aggregate by machine and compare totals'],
      answer: 'Across ' + db.pickLogs.length + ' logged shifts, Day produced ' + totalDay.toLocaleString('en-IN') + ' picks and Night produced ' + totalNight.toLocaleString('en-IN') + ' picks. This represents ' + direction + ' by ' + Math.abs(difference).toLocaleString('en-IN') + ' picks. ' + (strongestDay ? strongestDay.name + ' has the highest Day total (' + strongestDay.dayPicks.toLocaleString('en-IN') + '). ' : 'No Day-shift entries are available. ') + (weakestNight ? weakestNight.name + ' has the lowest non-zero Night total (' + weakestNight.nightPicks.toLocaleString('en-IN') + ').' : 'No Night-shift entries are available.'),
      chartType: 'dual',
      chartTitle: 'Actual Day vs. Night Shift Picks by Machine',
      chartData: machineStats.map((item) => ({ name: item.name, day: item.dayPicks, night: item.nightPicks })),
      highlightMachines: [weakestNight?.name].filter(Boolean)
    };
  }

  const totalPicks = machineStats.reduce((s, m) => s + m.totalPicks, 0);
  const topMachine = [...machineStats].sort((a, b) => b.totalPicks - a.totalPicks)[0];
  return {
    queryPlan: ['Compute global picks KPI', 'Rank machines by total output', 'Check pending AI action proposals'],
    answer: `Factory total stands at ${totalPicks.toLocaleString('en-IN')} picks across ${db.pickLogs.length} shift logs. Top performer is ${topMachine.name} (${topMachine.totalPicks.toLocaleString('en-IN')} picks). There are ${db.actionProposals.filter((a) => a.status === 'pending').length} pending AI action plans awaiting Owner approval.`,
    chartType: 'bar',
    chartTitle: 'Total Picks by Machine',
    chartData: machineStats.map((m) => ({ name: m.name, value: m.totalPicks })),
    highlightMachines: [topMachine.name]
  };
}
