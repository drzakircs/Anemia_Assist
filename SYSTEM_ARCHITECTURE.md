const MODEL_URL = new URL('../../model/model.json', import.meta.url);

let cachedModel = null;

export async function loadModel() {
  if (cachedModel) return cachedModel;
  const response = await fetch(MODEL_URL, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Unable to load model: ${response.status}`);
  cachedModel = await response.json();
  return cachedModel;
}

export function sigmoid(x) {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

export function logit(p) {
  const clipped = Math.min(1 - 1e-7, Math.max(1e-7, p));
  return Math.log(clipped / (1 - clipped));
}

export function deriveFeatures(input) {
  const WBC = Number(input.WBC);
  const RBC = Number(input.RBC);
  const HGB = Number(input.HGB);
  const HCT = Number(input.HCT);
  const MCV = Number(input.MCV);
  const MCH = Number(input.MCH);
  const MCHC = Number(input.MCHC);
  const PLT = Number(input.PLT);
  const div = (a, b) => Math.abs(b) < 1e-9 ? 0 : a / b;
  return [
    WBC, RBC, HGB, HCT, MCV, MCH, MCHC, PLT,
    div(MCV, RBC),
    div(HGB, HCT),
    div(HCT, RBC),
    div(HGB, RBC),
    MCV * RBC,
    div(MCH, RBC),
    div(PLT, WBC),
    (MCV * MCV * MCH) / 100,
    MCV - RBC - (5 * HGB) - 3.4,
  ];
}

function predictLogistic(model, features) {
  const { mean, scale, coefficients, intercept } = model.logistic;
  let score = intercept;
  for (let i = 0; i < features.length; i += 1) {
    const z = (features[i] - mean[i]) / (scale[i] || 1);
    score += coefficients[i] * z;
  }
  return { probability: sigmoid(score), score };
}

function evaluateTree(nodes, features) {
  let index = 0;
  while (nodes[index].left !== -1) {
    const node = nodes[index];
    index = features[node.feature] <= node.threshold ? node.left : node.right;
  }
  return nodes[index].value;
}

function predictGradientBoosting(model, features) {
  let raw = model.gradient_boosting.init_raw_score;
  const rate = model.gradient_boosting.learning_rate;
  for (const tree of model.gradient_boosting.trees) {
    raw += rate * evaluateTree(tree, features);
  }
  return { probability: sigmoid(raw), score: raw };
}

function conformalPValue(sortedScores, candidateScore) {
  // Smoothed finite-sample conformal p-value.
  let low = 0;
  let high = sortedScores.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedScores[mid] < candidateScore) low = mid + 1;
    else high = mid;
  }
  const greaterOrEqual = sortedScores.length - low;
  return (greaterOrEqual + 1) / (sortedScores.length + 1);
}

export function predictWithModel(model, input, alpha = null) {
  const features = deriveFeatures(input);
  const logistic = predictLogistic(model, features);
  const gradient = predictGradientBoosting(model, features);
  const wLR = model.ensemble.logistic_weight;
  const blended = Math.min(1 - 1e-7, Math.max(1e-7,
    wLR * logistic.probability + model.ensemble.gradient_boosting_weight * gradient.probability));
  const calibrated = sigmoid(
    model.calibration.intercept + model.calibration.slope * logit(blended)
  );
  const threshold = model.thresholds.balanced.threshold;
  const predictedLabel = calibrated >= threshold ? 1 : 0;
  const low = model.referral_policy.low;
  const high = model.referral_policy.high;
  const referral = calibrated > low && calibrated < high;
  const conformalAlpha = alpha ?? model.conformal.default_alpha;
  const pHealthy = conformalPValue(model.conformal.healthy_scores, calibrated);
  const pAnemic = conformalPValue(model.conformal.anemic_scores, 1 - calibrated);
  const predictionSet = [];
  if (pHealthy > conformalAlpha) predictionSet.push('Healthy morphology pattern');
  if (pAnemic > conformalAlpha) predictionSet.push('Anemic/abnormal morphology pattern');

  const contributions = model.training.feature_order.map((name, i) => {
    const standardized = (features[i] - model.logistic.mean[i]) / (model.logistic.scale[i] || 1);
    return { name, value: features[i], contribution: model.logistic.coefficients[i] * standardized };
  }).sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    probability: calibrated,
    predictedLabel,
    predictedClass: predictedLabel ? 'Anemic/abnormal morphology pattern' : 'Healthy morphology pattern',
    threshold,
    referral,
    referralBand: { low, high },
    componentProbabilities: {
      logistic: logistic.probability,
      gradientBoosting: gradient.probability,
      blended,
    },
    conformal: { alpha: conformalAlpha, pHealthy, pAnemic, predictionSet },
    features,
    contributions,
  };
}

export function validateInputs(model, input) {
  const errors = [];
  const warnings = [];
  for (const feature of model.training.required_features) {
    const raw = input[feature];
    const value = Number(raw);
    const ref = model.feature_reference[feature];
    if (raw === '' || raw === null || raw === undefined || Number.isNaN(value)) {
      errors.push(`${feature} is required.`);
      continue;
    }
    if (value < ref.min || value > ref.max) {
      errors.push(`${feature} is outside the model's plausible input range (${ref.min}–${ref.max} ${ref.unit}).`);
    }
  }
  const hgb = Number(input.HGB);
  const hct = Number(input.HCT);
  const rbc = Number(input.RBC);
  if (Number.isFinite(hgb) && Number.isFinite(hct)) {
    const calculatedMCHC = hct > 0 ? (hgb / hct) * 100 : NaN;
    if (Number.isFinite(calculatedMCHC) && Math.abs(calculatedMCHC - Number(input.MCHC)) > 4) {
      warnings.push('Entered HGB, HCT and MCHC are internally discordant; verify transcription and analyzer output.');
    }
  }
  if (Number.isFinite(hct) && Number.isFinite(rbc)) {
    const calculatedMCV = rbc > 0 ? (hct / rbc) * 10 : NaN;
    if (Number.isFinite(calculatedMCV) && Math.abs(calculatedMCV - Number(input.MCV)) > 8) {
      warnings.push('Entered HCT, RBC and MCV are internally discordant; verify units and transcription.');
    }
  }
  return { errors, warnings };
}
