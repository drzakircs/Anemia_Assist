import { loadModel, predictWithModel } from './model.js';

const status = document.getElementById('status');
try {
  const model = await loadModel();
  const sample = { WBC: 7.2, RBC: 4.65, HGB: 14.1, HCT: 42.0, MCV: 90.3, MCH: 30.3, MCHC: 33.6, PLT: 265 };
  const prediction = predictWithModel(model, sample);
  if (!Number.isFinite(prediction.probability)) throw new Error('Model returned a non-finite probability.');
  status.innerHTML = `<p class="ok"><strong>PASS</strong></p>
    <ul><li>Site path: <code>${location.pathname}</code></li>
    <li>Model version: <code>${model.model_version}</code></li>
    <li>Model records: <code>${model.training.records}</code></li>
    <li>Runtime prediction: <code>${prediction.probability.toFixed(6)}</code></li></ul>`;
} catch (error) {
  status.innerHTML = `<p class="bad"><strong>FAIL</strong></p><pre>${String(error.stack || error.message || error)}</pre>`;
}
