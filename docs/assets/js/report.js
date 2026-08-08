function safeFileStem(value) {
  const raw = String(value || 'assessment').trim();
  return (raw.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'assessment');
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;'
  })[char]);
}

export function buildReportText(state) {
  const lines = [];
  lines.push('ANEMIAASSIST CLINICAL DECISION-SUPPORT REPORT');
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  lines.push(`Patient/reference ID: ${state.patient.id || 'Not entered'}`);
  lines.push(`Population: ${state.hb?.group || state.patient.population}`);
  lines.push('');
  lines.push('CBC INPUT');
  Object.entries(state.input).forEach(([key, value]) => lines.push(`${key}: ${value}`));
  lines.push('');
  lines.push(`WHO haemoglobin interpretation: ${state.hb?.severity || 'Unavailable'}`);
  if (state.mlScope.inScope) {
    lines.push(`ML morphology-risk probability: ${(state.prediction.probability * 100).toFixed(1)}%`);
    lines.push(`ML classification: ${state.prediction.predictedClass}`);
    lines.push(`Referral recommendation: ${state.prediction.referral ? 'Expert review / uncertain band' : 'Outside uncertainty band'}`);
    lines.push(`Conformal set: ${state.prediction.conformal.predictionSet.join(' OR ') || 'Empty set — review required'}`);
  } else {
    lines.push(`ML output: Out-of-scope — ${state.mlScope.message}`);
  }
  lines.push(`Morphology heuristic: ${state.heuristics.text}`);
  if (state.prompts.flags.length) {
    lines.push(''); lines.push('SAFETY FLAGS');
    state.prompts.flags.forEach((x) => lines.push(`- ${x}`));
  }
  lines.push(''); lines.push('CLINICAL REVIEW PROMPTS');
  state.prompts.prompts.forEach((x) => lines.push(`- ${x}`));
  lines.push('');
  lines.push('LIMITATION: This application is a clinical decision-support research prototype. It does not diagnose anaemia, determine aetiology, prescribe treatment, or replace clinician judgment, validated laboratory methods, local guidelines, or specialist review.');
  return lines.join('\n');
}

export function printReport(state) {
  const text = buildReportText(state);
  const win = window.open('', '_blank');
  if (win) win.opener = null;
  if (!win) throw new Error('Pop-up blocked. Allow pop-ups to print the report.');
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>AnemiaAssist Report</title>
    <style>body{font:14px/1.55 system-ui;margin:36px;color:#172033}h1{color:#0f766e;font-size:24px}.box{border:1px solid #cbd5e1;border-radius:12px;padding:18px;white-space:pre-wrap}.notice{margin-top:20px;padding:14px;background:#fff7ed;border-left:4px solid #ea580c}@media print{button{display:none}}</style></head>
    <body><h1>AnemiaAssist Clinical Decision-Support Report</h1><div class="box">${escapeHtml(text)}</div><div class="notice"><strong>Decision support only.</strong> Review all results clinically.</div><p><button onclick="window.print()">Print / Save PDF</button></p></body></html>`);
  win.document.close();
}

export function downloadJson(state) {
  const blob = new Blob([JSON.stringify({ ...state, generatedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `anemia-assist-${safeFileStem(state.patient.id)}.json`; a.click();
  URL.revokeObjectURL(url);
}

export function downloadText(state) {
  const blob = new Blob([buildReportText(state)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `anemia-assist-${safeFileStem(state.patient.id)}.txt`; a.click();
  URL.revokeObjectURL(url);
}
