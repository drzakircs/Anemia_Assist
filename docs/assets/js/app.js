import { loadModel, predictWithModel, validateInputs, deriveFeatures } from './model.js';
import { WHO_GROUPS, interpretHaemoglobin, morphologyHeuristics, clinicalPrompts, mlScope } from './clinical.js';
import { buildReportText, printReport, downloadJson, downloadText } from './report.js';

const state = { model: null, current: null, batchRows: [] };
const $ = (id) => document.getElementById(id);
const qsa = (selector) => [...document.querySelectorAll(selector)];
const fmt = (value, digits = 3) => Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : '—';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
})[char]);

function setPanel(name) {
  qsa('.panel').forEach((panel) => panel.classList.toggle('active', panel.id === `panel-${name}`));
  qsa('.nav-btn[data-panel]').forEach((button) => button.classList.toggle('active', button.dataset.panel === name));
  window.scrollTo({ top: document.querySelector('.layout').offsetTop - 72, behavior: 'smooth' });
}

function collectInput() {
  const input = {};
  for (const key of state.model.training.required_features) input[key] = $(key).value;
  return input;
}

function collectPatient() {
  return {
    id: $('patientId').value.trim(),
    population: $('population').value,
    encounterDate: $('encounterDate').value,
    clinician: $('clinician').value.trim(),
    adjusted: $('adjusted').checked,
  };
}

function messageBox(kind, title, items) {
  if (!items?.length) return '';
  return `<div class="notice ${kind}"><strong>${escapeHtml(title)}</strong><ul class="error-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`;
}

function riskClass(probability, referral) {
  if (referral) return { text: 'Uncertain — review', cls: 'mid' };
  if (probability >= state.model.referral_policy.high) return { text: 'High morphology-risk', cls: 'high' };
  return { text: 'Low morphology-risk', cls: 'low' };
}

function featureLabel(name) {
  return ({
    Mentzer_Index: 'Mentzer index', HGB_HCT_Ratio: 'HGB/HCT', HCT_RBC_Ratio: 'HCT/RBC',
    HGB_RBC_Ratio: 'HGB/RBC', MCV_RBC_Product: 'MCV × RBC', MCH_RBC_Ratio: 'MCH/RBC',
    Platelet_WBC_Ratio: 'Platelet/WBC', Shine_Lal_Index: 'Shine–Lal', England_Fraser_Index: 'England–Fraser',
  })[name] || name;
}

function renderResult(current) {
  $('emptyResult').classList.add('hidden');
  $('resultContent').classList.remove('hidden');
  const { prediction, hb, heuristics, prompts, mlScope: scope } = current;

  $('safetyFlags').innerHTML = prompts.flags.length
    ? messageBox('danger', 'Safety flags requiring direct clinical review', prompts.flags)
    : '';
  $('hbSeverity').textContent = hb?.severity || 'Unavailable';
  $('hbDetail').textContent = hb ? `HGB ${hb.hgb.toFixed(1)} g/dL; no-anaemia cutoff ≥${hb.threshold.toFixed(1)} g/dL` : '';
  $('hbAdjustmentNote').innerHTML = `<strong>WHO interpretation note</strong>${hb?.note || ''}`;
  $('morphPattern').textContent = heuristics.size;
  $('morphDetail').textContent = heuristics.text;
  $('scopeMessage').textContent = scope.message;

  if (scope.inScope) {
    const percent = prediction.probability * 100;
    $('riskGauge').style.setProperty('--angle', `${(percent * 1.8).toFixed(1)}deg`);
    $('riskValue').textContent = `${percent.toFixed(1)}%`;
    $('riskLabel').textContent = prediction.predictedClass;
    const risk = riskClass(prediction.probability, prediction.referral);
    $('riskTag').textContent = risk.text;
    $('riskTag').className = `tag ${risk.cls}`;
    $('referralAction').textContent = prediction.referral ? 'Expert review' : 'Automated band';
    $('referralDetail').textContent = prediction.referral
      ? `Probability lies between ${(prediction.referralBand.low*100).toFixed(0)}% and ${(prediction.referralBand.high*100).toFixed(0)}%.`
      : 'Probability lies outside the cross-validated uncertainty band.';
    $('conformalSet').textContent = prediction.conformal.predictionSet.length
      ? prediction.conformal.predictionSet.join(' OR ') : 'Empty set';
    $('conformalDetail').textContent = `90% nominal set; pHealthy ${prediction.conformal.pHealthy.toFixed(3)}, pAnemic ${prediction.conformal.pAnemic.toFixed(3)}.`;

    const top = prediction.contributions.slice(0, 8);
    const maxAbs = Math.max(...top.map((x) => Math.abs(x.contribution)), .001);
    $('contributions').innerHTML = top.map((item) => {
      const width = Math.max(3, Math.abs(item.contribution) / maxAbs * 100);
      const sign = item.contribution >= 0 ? '+' : '−';
      return `<div class="contrib-row"><span>${featureLabel(item.name)}</span><div class="contrib-bar"><div class="contrib-fill ${item.contribution < 0 ? 'negative' : ''}" style="width:${width}%"></div></div><strong>${sign}${Math.abs(item.contribution).toFixed(2)}</strong></div>`;
    }).join('');
  } else {
    $('riskGauge').style.setProperty('--angle', '0deg');
    $('riskValue').textContent = 'N/A';
    $('riskLabel').textContent = 'ML score out-of-scope';
    $('riskTag').textContent = 'Clinical rule only';
    $('riskTag').className = 'tag mid';
    $('referralAction').textContent = 'Direct review';
    $('referralDetail').textContent = 'Do not apply the research ML score to this selected population.';
    $('conformalSet').textContent = 'Not applicable';
    $('conformalDetail').textContent = 'Conformal uncertainty is tied to the ML development population.';
    $('contributions').innerHTML = '<div class="notice warning"><strong>Model explanation suppressed</strong>The selected population is outside the model’s intended scope.</div>';
  }

  $('clinicalPrompts').innerHTML = prompts.prompts.map((p) => `<li>${p}</li>`).join('');
  const f = prediction.features;
  const names = state.model.training.feature_order;
  const map = Object.fromEntries(names.map((name, i) => [name, f[i]]));
  const derived = [
    ['Mentzer index', map.Mentzer_Index, 'MCV / RBC'],
    ['Shine–Lal index', map.Shine_Lal_Index, 'MCV² × MCH / 100'],
    ['England–Fraser', map.England_Fraser_Index, 'MCV − RBC − 5×HGB − 3.4'],
    ['Platelet/WBC', map.Platelet_WBC_Ratio, 'Supportive context only'],
  ];
  $('derivedMetrics').innerHTML = derived.map(([name, value, note]) => `<div class="metric"><div class="metric-label">${name}</div><div class="metric-value">${fmt(value,2)}</div><div class="metric-note">${note}</div></div>`).join('');
  setPanel('results');
}

function analyze() {
  const input = collectInput();
  const patient = collectPatient();
  const validation = validateInputs(state.model, input);
  $('formMessages').innerHTML = messageBox('danger', 'Correct the following inputs', validation.errors)
    + messageBox('warning', 'Verify the following', validation.warnings);
  if (validation.errors.length) return;
  const numericInput = Object.fromEntries(Object.entries(input).map(([k,v]) => [k, Number(v)]));
  const scope = mlScope(patient);
  const prediction = predictWithModel(state.model, numericInput);
  const hb = interpretHaemoglobin(numericInput.HGB, patient.population, patient.adjusted);
  const heuristics = morphologyHeuristics(numericInput, scope.adult);
  const prompts = clinicalPrompts(numericInput, hb, patient);
  state.current = { patient, input: numericInput, prediction, hb, heuristics, prompts, mlScope: scope, modelVersion: state.model.model_version };
  renderResult(state.current);
}

function clearPatientData() {
  $('cbcForm').reset();
  $('patientId').value = '';
  $('clinician').value = '';
  $('adjusted').checked = false;
  state.current = null;
  $('resultContent').classList.add('hidden');
  $('emptyResult').classList.remove('hidden');
  $('formMessages').innerHTML = '';
}

let exampleIndex = 0;
const examples = [
  { WBC: 7.2, RBC: 4.65, HGB: 14.1, HCT: 42.0, MCV: 90.3, MCH: 30.3, MCHC: 33.6, PLT: 265 },
  { WBC: 8.5, RBC: 4.37, HGB: 10.1, HCT: 29.9, MCV: 68.4, MCH: 23.1, MCHC: 33.8, PLT: 376 },
];
function loadExample() {
  const example = examples[exampleIndex % examples.length];
  exampleIndex += 1;
  Object.entries(example).forEach(([key, value]) => { $(key).value = value; });
  $('population').value = exampleIndex % 2 === 0 ? 'adult_woman' : 'adult_man';
  $('formMessages').innerHTML = '<div class="notice"><strong>Example loaded</strong>Replace all values with the verified patient CBC before clinical review.</div>';
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i], next = text[i+1];
    if (ch === '"' && quoted && next === '"') { field += '"'; i += 1; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { row.push(field); field = ''; }
    else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(field); field = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field); if (row.some((v) => v.trim() !== '')) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((values) => Object.fromEntries(headers.map((h, i) => [h, values[i]?.trim() ?? ''])));
}

function csvEscape(value) {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replaceAll('"','""')}"` : s;
}

function analyzeBatch(rows) {
  const required = state.model.training.required_features;
  const output = [];
  const invalid = [];
  rows.forEach((row, index) => {
    const input = Object.fromEntries(required.map((key) => [key, row[key]]));
    const check = validateInputs(state.model, input);
    if (check.errors.length) { invalid.push(`Row ${index+2}: ${check.errors.join(' ')}`); return; }
    const numeric = Object.fromEntries(Object.entries(input).map(([k,v]) => [k, Number(v)]));
    const patient = { population: row.population || 'adult_woman', adjusted: String(row.adjusted).toLowerCase() === 'true' || row.adjusted === '1' };
    const scope = mlScope(patient);
    const prediction = predictWithModel(state.model, numeric);
    const hb = interpretHaemoglobin(numeric.HGB, patient.population, patient.adjusted);
    output.push({ ...row, patient_id: row.patient_id || `row-${index+2}`, who_hgb_category: hb?.severity || '', ml_in_scope: scope.inScope, ml_probability: scope.inScope ? prediction.probability : '', ml_class: scope.inScope ? prediction.predictedClass : 'Out-of-scope', referral: scope.inScope ? prediction.referral : true, conformal_set: scope.inScope ? prediction.conformal.predictionSet.join(' | ') : 'Out-of-scope' });
  });
  state.batchRows = output;
  $('batchMessages').innerHTML = messageBox('warning', 'Rows not analyzed', invalid);
  $('batchBody').innerHTML = output.slice(0, 100).map((r) => `<tr><td>${escapeHtml(r.patient_id)}</td><td>${escapeHtml(r.who_hgb_category)}</td><td>${r.ml_probability === '' ? 'N/A' : (r.ml_probability*100).toFixed(1)+'%'}</td><td>${escapeHtml(r.ml_class)}</td><td>${r.referral ? 'Review' : 'No'}</td></tr>`).join('');
  $('batchResults').classList.toggle('hidden', output.length === 0);
}

function downloadBatch() {
  if (!state.batchRows.length) return;
  const headers = [...new Set(state.batchRows.flatMap((r) => Object.keys(r)))];
  const lines = [headers.join(','), ...state.batchRows.map((r) => headers.map((h) => csvEscape(r[h])).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'anemia-assist-batch-results.csv'; a.click(); URL.revokeObjectURL(a.href);
}

function downloadTemplate() {
  const headers = ['patient_id','population','adjusted',...state.model.training.required_features];
  const example = ['case-001','adult_woman','false','7.2','4.65','14.1','42.0','90.3','30.3','33.6','265'];
  const blob = new Blob([[headers.join(','), example.join(',')].join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'anemia-assist-template.csv'; a.click(); URL.revokeObjectURL(a.href);
}

function renderModelEvidence(model) {
  const m = model.internal_validation.metrics;
  $('modelVersion').textContent = `${model.model_version} · ${model.sha256.slice(0,10)}`;
  $('modelMetrics').innerHTML = [
    ['Balanced accuracy', m.balanced_accuracy], ['Sensitivity', m.sensitivity], ['Specificity', m.specificity],
    ['MCC', m.mcc], ['ROC-AUC', m.roc_auc], ['Brier score', m.brier_score],
  ].map(([label,value]) => `<div class="metric"><div class="metric-label">${label}</div><div class="metric-value">${Number(value).toFixed(3)}</div><div class="metric-note">Internal cross-fitted estimate</div></div>`).join('');
}

async function init() {
  $('encounterDate').value = new Date().toISOString().slice(0,10);
  try {
    state.model = await loadModel();
    $('modelStatus').textContent = '● Model ready';
    $('modelStatus').className = 'pill good';
    renderModelEvidence(state.model);
  } catch (error) {
    $('modelStatus').textContent = '● Model unavailable';
    $('modelStatus').className = 'pill warn';
    $('formMessages').innerHTML = messageBox('danger', 'Application model failed to load', [error.message, 'Serve this folder through GitHub Pages or a local HTTP server; do not open index.html directly with file://.']);
    return;
  }

  qsa('[data-panel]').forEach((button) => button.addEventListener('click', () => setPanel(button.dataset.panel)));
  qsa('[data-go]').forEach((button) => button.addEventListener('click', () => setPanel(button.dataset.go)));
  $('cbcForm').addEventListener('submit', (event) => { event.preventDefault(); analyze(); });
  $('loadExample').addEventListener('click', loadExample);
  $('clearForm').addEventListener('click', clearPatientData);
  $('printReport').addEventListener('click', () => state.current && printReport(state.current));
  $('downloadJson').addEventListener('click', () => state.current && downloadJson(state.current));
  $('downloadText').addEventListener('click', () => state.current && downloadText(state.current));
  $('copyReport').addEventListener('click', async () => {
    if (!state.current) return;
    try {
      await navigator.clipboard.writeText(buildReportText(state.current));
      $('copyReport').textContent = 'Copied';
    } catch {
      $('copyReport').textContent = 'Clipboard unavailable';
    }
    setTimeout(() => $('copyReport').textContent = 'Copy summary', 1600);
  });
  $('downloadTemplate').addEventListener('click', downloadTemplate);
  $('downloadBatch').addEventListener('click', downloadBatch);
  $('batchFile').addEventListener('change', async (event) => { const file = event.target.files[0]; if (!file) return; analyzeBatch(parseCsv(await file.text())); });

  const acknowledged = localStorage.getItem('anemiaAssistDisclaimer') === 'accepted-v1';
  $('disclaimerModal').classList.toggle('hidden', acknowledged);
  $('acknowledge').addEventListener('change', () => { $('acceptDisclaimer').disabled = !$('acknowledge').checked; });
  $('acceptDisclaimer').addEventListener('click', () => { localStorage.setItem('anemiaAssistDisclaimer', 'accepted-v1'); $('disclaimerModal').classList.add('hidden'); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./service-worker.js').catch(() => {});
}

init();
