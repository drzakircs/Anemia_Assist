# Data dictionary

## CBC fields

| Field | Meaning | Unit | Model plausible range |
|---|---|---|---:|
| WBC | White blood-cell count | 10^9/L | 0.1–100 |
| RBC | Red blood-cell count | 10^12/L | 0.5–9 |
| HGB | Haemoglobin | g/dL | 1–25 |
| HCT | Haematocrit | % | 5–75 |
| MCV | Mean corpuscular volume | fL | 30–160 |
| MCH | Mean corpuscular haemoglobin | pg | 5–60 |
| MCHC | Mean corpuscular haemoglobin concentration | g/dL | 15–50 |
| PLT | Platelet count | 10^9/L | 1–2000 |

These limits are model input plausibility limits, not laboratory reference intervals or clinical critical values.

## Batch population keys

| Key | Category |
|---|---|
| `child_6_23` | Child 6–23 months |
| `child_24_59` | Child 24–59 months |
| `child_5_11` | Child 5–11 years |
| `adolescent_girl` | Girl 12–14 years, nonpregnant |
| `adolescent_boy` | Boy 12–14 years |
| `adult_woman` | Woman 15–65 years, nonpregnant |
| `adult_man` | Man 15–65 years |
| `pregnancy_t1` | Pregnancy first trimester |
| `pregnancy_t2` | Pregnancy second trimester |
| `pregnancy_t3` | Pregnancy third trimester |

## Output fields

- `who_hgb_category`
- `ml_in_scope`
- `ml_probability`
- `ml_class`
- `referral`
- `conformal_set`
