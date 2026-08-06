from __future__ import annotations

import json
import math
import hashlib
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd
from scipy.special import expit, logit
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, balanced_accuracy_score, brier_score_loss,
    confusion_matrix, f1_score, log_loss, matthews_corrcoef,
    precision_score, recall_score, roc_auc_score, average_precision_score,
)
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

RANDOM_STATE = 20260730
CORE = ["WBC", "RBC", "HGB", "HCT", "MCV", "MCH", "MCHC", "PLT"]
ENGINEERED = [
    "Mentzer_Index", "HGB_HCT_Ratio", "HCT_RBC_Ratio", "HGB_RBC_Ratio",
    "MCV_RBC_Product", "MCH_RBC_Ratio", "Platelet_WBC_Ratio",
    "Shine_Lal_Index", "England_Fraser_Index",
]
FEATURES = CORE + ENGINEERED


def safe_div(a, b):
    b = np.asarray(b, dtype=float)
    return np.asarray(a, dtype=float) / np.where(np.abs(b) < 1e-9, np.nan, b)


def feature_frame(df: pd.DataFrame) -> pd.DataFrame:
    x = df[CORE].astype(float).copy()
    x["Mentzer_Index"] = safe_div(x["MCV"], x["RBC"])
    x["HGB_HCT_Ratio"] = safe_div(x["HGB"], x["HCT"])
    x["HCT_RBC_Ratio"] = safe_div(x["HCT"], x["RBC"])
    x["HGB_RBC_Ratio"] = safe_div(x["HGB"], x["RBC"])
    x["MCV_RBC_Product"] = x["MCV"] * x["RBC"]
    x["MCH_RBC_Ratio"] = safe_div(x["MCH"], x["RBC"])
    x["Platelet_WBC_Ratio"] = safe_div(x["PLT"], x["WBC"])
    x["Shine_Lal_Index"] = (x["MCV"] ** 2) * x["MCH"] / 100.0
    x["England_Fraser_Index"] = x["MCV"] - x["RBC"] - (5.0 * x["HGB"]) - 3.4
    x = x.replace([np.inf, -np.inf], np.nan)
    if x.isna().any().any():
        medians = x.median(numeric_only=True)
        x = x.fillna(medians)
    return x[FEATURES]


def make_logistic():
    return Pipeline([
        ("scale", StandardScaler()),
        ("model", LogisticRegression(
            C=0.6, penalty="l2", class_weight="balanced", solver="liblinear",
            max_iter=5000, random_state=RANDOM_STATE,
        )),
    ])


def make_gbdt():
    return GradientBoostingClassifier(
        n_estimators=180, learning_rate=0.035, max_depth=2,
        min_samples_leaf=8, subsample=0.9, random_state=RANDOM_STATE,
    )


def metrics(y, p, threshold=0.5):
    pred = (p >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
    return {
        "accuracy": float(accuracy_score(y, pred)),
        "balanced_accuracy": float(balanced_accuracy_score(y, pred)),
        "sensitivity": float(recall_score(y, pred)),
        "specificity": float(tn / (tn + fp)),
        "precision_ppv": float(precision_score(y, pred, zero_division=0)),
        "npv": float(tn / (tn + fn)),
        "f1": float(f1_score(y, pred)),
        "mcc": float(matthews_corrcoef(y, pred)),
        "roc_auc": float(roc_auc_score(y, p)),
        "pr_auc": float(average_precision_score(y, p)),
        "brier_score": float(brier_score_loss(y, p)),
        "log_loss": float(log_loss(y, np.c_[1-p, p], labels=[0,1])),
        "tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp),
        "threshold": float(threshold),
    }


def choose_thresholds(y, p):
    rows = []
    for t in np.linspace(0.05, 0.95, 181):
        m = metrics(y, p, t)
        rows.append((t, m))
    balanced = max(rows, key=lambda z: (z[1]["mcc"], z[1]["balanced_accuracy"], z[1]["f1"]))
    screening_candidates = [z for z in rows if z[1]["sensitivity"] >= 0.95]
    screening = max(screening_candidates, key=lambda z: (z[1]["specificity"], z[1]["mcc"])) if screening_candidates else balanced
    confirmation_candidates = [z for z in rows if z[1]["specificity"] >= 0.95]
    confirmation = max(confirmation_candidates, key=lambda z: (z[1]["sensitivity"], z[1]["mcc"])) if confirmation_candidates else balanced
    return {
        "screening": {"threshold": float(screening[0]), **screening[1]},
        "balanced": {"threshold": float(balanced[0]), **balanced[1]},
        "confirmation": {"threshold": float(confirmation[0]), **confirmation[1]},
    }


def choose_referral(y, p):
    best = None
    for high in np.linspace(0.60, 0.95, 36):
        low = 1.0 - high
        accept = (p <= low) | (p >= high)
        if accept.sum() < 50:
            continue
        m = metrics(y[accept], p[accept], 0.5)
        row = {"low": float(low), "high": float(high), "coverage": float(accept.mean()), **m}
        if m["balanced_accuracy"] >= 0.95:
            if best is None or row["coverage"] > best["coverage"]:
                best = row
    if best is None:
        high = 0.80; low = 0.20; accept = (p <= low) | (p >= high)
        best = {"low": low, "high": high, "coverage": float(accept.mean()), **metrics(y[accept], p[accept], 0.5)}
    return best


def bootstrap_ci(y, p, threshold, n=1000):
    rng = np.random.default_rng(RANDOM_STATE + 99)
    names = ["accuracy", "balanced_accuracy", "sensitivity", "specificity", "f1", "mcc", "roc_auc", "pr_auc", "brier_score"]
    samples = {k: [] for k in names}
    idx0 = np.where(y == 0)[0]; idx1 = np.where(y == 1)[0]
    for _ in range(n):
        idx = np.r_[rng.choice(idx0, len(idx0), True), rng.choice(idx1, len(idx1), True)]
        m = metrics(y[idx], p[idx], threshold)
        for k in names: samples[k].append(m[k])
    point = metrics(y, p, threshold)
    return {k: {"estimate": point[k], "ci95_low": float(np.quantile(samples[k], .025)), "ci95_high": float(np.quantile(samples[k], .975))} for k in names}


def export_tree(tree):
    t = tree.tree_
    nodes = []
    for i in range(t.node_count):
        nodes.append({
            "left": int(t.children_left[i]),
            "right": int(t.children_right[i]),
            "feature": int(t.feature[i]),
            "threshold": float(t.threshold[i]),
            "value": float(t.value[i, 0, 0]),
        })
    return nodes


def model_sha256(payload):
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode()
    return hashlib.sha256(raw).hexdigest()


def main(data_path: Path, output_dir: Path):
    df = pd.read_csv(data_path)
    y = df["target_binary_corrected"].astype(int).to_numpy()
    X = feature_frame(df)
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    p_lr = np.zeros(len(df)); p_gb = np.zeros(len(df))
    fold_rows = []
    for fold, (tr, va) in enumerate(skf.split(X, y), 1):
        lr = make_logistic(); gb = make_gbdt()
        lr.fit(X.iloc[tr], y[tr]); gb.fit(X.iloc[tr], y[tr])
        p_lr[va] = lr.predict_proba(X.iloc[va])[:, 1]
        p_gb[va] = gb.predict_proba(X.iloc[va])[:, 1]
        fold_rows.append({"fold": fold, "logistic": metrics(y[va], p_lr[va]), "gradient_boosting": metrics(y[va], p_gb[va])})

    weights = np.linspace(0, 1, 101)
    blend_losses = []
    for w in weights:
        p = np.clip(w * p_lr + (1-w) * p_gb, 1e-6, 1-1e-6)
        blend_losses.append(log_loss(y, np.c_[1-p,p], labels=[0,1]))
    w_lr = float(weights[int(np.argmin(blend_losses))]); w_gb = 1-w_lr
    raw_blend = np.clip(w_lr*p_lr + w_gb*p_gb, 1e-6, 1-1e-6)

    # Cross-fitted Platt calibration of the blend.
    p_cal_oof = np.zeros(len(df))
    for tr, va in skf.split(raw_blend.reshape(-1,1), y):
        cal = LogisticRegression(C=1e6, solver="lbfgs", max_iter=3000)
        cal.fit(logit(raw_blend[tr]).reshape(-1,1), y[tr])
        p_cal_oof[va] = cal.predict_proba(logit(raw_blend[va]).reshape(-1,1))[:,1]
    final_cal = LogisticRegression(C=1e6, solver="lbfgs", max_iter=3000)
    final_cal.fit(logit(raw_blend).reshape(-1,1), y)

    threshold_sets = choose_thresholds(y, p_cal_oof)
    referral = choose_referral(y, p_cal_oof)
    balanced_t = threshold_sets["balanced"]["threshold"]
    performance = metrics(y, p_cal_oof, balanced_t)
    ci = bootstrap_ci(y, p_cal_oof, balanced_t, n=1000)

    # Class-conditional conformal nonconformity scores from independent OOF probabilities.
    scores_healthy = np.sort(1.0 - (1.0 - p_cal_oof[y == 0]))  # equals p for true healthy
    scores_anemic = np.sort(1.0 - p_cal_oof[y == 1])

    final_lr = make_logistic(); final_gb = make_gbdt()
    final_lr.fit(X, y); final_gb.fit(X, y)
    scaler = final_lr.named_steps["scale"]
    lr = final_lr.named_steps["model"]
    prior = float(final_gb.init_.class_prior_[1])
    gb_init_raw = float(math.log(prior / (1-prior)))

    payload = {
        "schema_version": "1.0.0",
        "model_version": "2026.07.30-v1",
        "name": "AnemiaAssist CBC Morphology Risk Ensemble",
        "intended_output": "Probability that CBC features are consistent with an abnormal/anemic RBC morphology report in the development dataset.",
        "not_a_diagnosis": True,
        "training": {
            "records": int(len(df)),
            "target_anemic": int(y.sum()),
            "target_healthy": int((1-y).sum()),
            "label_source": "Paired morphology report OCR and structured rules; 81 source-folder labels corrected.",
            "required_features": CORE,
            "derived_features": ENGINEERED,
            "feature_order": FEATURES,
            "population_limit": "Research cohort demographics were unavailable; ML output is not validated for children, pregnancy, older adults, altitude/smoking adjustment, or external sites.",
        },
        "feature_reference": {
            "WBC": {"unit": "10^9/L", "min": 0.1, "max": 100},
            "RBC": {"unit": "10^12/L", "min": 0.5, "max": 9},
            "HGB": {"unit": "g/dL", "min": 1, "max": 25},
            "HCT": {"unit": "%", "min": 5, "max": 75},
            "MCV": {"unit": "fL", "min": 30, "max": 160},
            "MCH": {"unit": "pg", "min": 5, "max": 60},
            "MCHC": {"unit": "g/dL", "min": 15, "max": 50},
            "PLT": {"unit": "10^9/L", "min": 1, "max": 2000},
        },
        "ensemble": {"logistic_weight": w_lr, "gradient_boosting_weight": w_gb},
        "logistic": {
            "mean": scaler.mean_.tolist(), "scale": scaler.scale_.tolist(),
            "coefficients": lr.coef_[0].tolist(), "intercept": float(lr.intercept_[0]),
        },
        "gradient_boosting": {
            "learning_rate": float(final_gb.learning_rate), "init_raw_score": gb_init_raw,
            "trees": [export_tree(est[0]) for est in final_gb.estimators_],
        },
        "calibration": {"method": "Platt logistic on blended logit", "slope": float(final_cal.coef_[0,0]), "intercept": float(final_cal.intercept_[0])},
        "thresholds": threshold_sets,
        "referral_policy": referral,
        "conformal": {"healthy_scores": scores_healthy.tolist(), "anemic_scores": scores_anemic.tolist(), "default_alpha": 0.10},
        "internal_validation": {"method": "5-fold cross-fitted base models and cross-fitted Platt calibration", "metrics": performance, "bootstrap_95ci": ci, "folds": fold_rows},
        "provenance": {
            "dataset_file": data_path.name,
            "who_guideline": "WHO Guideline on haemoglobin cutoffs to define anaemia in individuals and populations, 2024",
            "who_guideline_is_separate": "Clinical haemoglobin interpretation is separate from the ML morphology-risk model.",
        },
    }
    payload["sha256"] = model_sha256(payload)
    (output_dir / "model.json").write_text(json.dumps(payload, indent=2), encoding="utf-8")

    # Known cases for browser consistency tests.
    examples = []
    for idx in [0, 1, 2, 100, 300, 500, 743]:
        row = X.iloc[idx].to_numpy(float)
        plr = final_lr.predict_proba(X.iloc[[idx]])[0,1]
        pgb = final_gb.predict_proba(X.iloc[[idx]])[0,1]
        raw = np.clip(w_lr*plr+w_gb*pgb,1e-6,1-1e-6)
        pc = final_cal.predict_proba([[logit(raw)]])[0,1]
        examples.append({"report_id": str(df.iloc[idx]["report_id"]), "input": {k: float(df.iloc[idx][k]) for k in CORE}, "expected_probability": float(pc)})
    (output_dir / "consistency_cases.json").write_text(json.dumps(examples, indent=2), encoding="utf-8")

    results = {
        "logistic_oof": metrics(y, p_lr, 0.5),
        "gradient_boosting_oof": metrics(y, p_gb, 0.5),
        "calibrated_ensemble_oof": performance,
        "blend_weights": {"logistic": w_lr, "gradient_boosting": w_gb},
        "thresholds": threshold_sets,
        "referral_policy": referral,
        "bootstrap_95ci": ci,
    }
    (output_dir / "training_results.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    pd.DataFrame({"report_id": df.report_id, "true_target": y, "p_logistic": p_lr, "p_gradient_boosting": p_gb, "p_calibrated_ensemble": p_cal_oof}).to_csv(output_dir / "cross_fitted_predictions.csv", index=False)
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    main(args.data, args.output)
