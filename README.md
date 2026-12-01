# AJOU TBI Prognosis Calculator (2026)

**Live calculator:** https://hyunwoo-j00.github.io/AJOU-TBI-CALCULATOR-2026/

A browser-based calculator for the AJOU prognostic models for adults with anatomically defined moderate-to-severe traumatic brain injury (head/neck AIS ≥3) admitted within 12 hours of injury. It estimates:

- 14-day mortality
- unfavorable outcome (GOSE 1–4) at 3, 6 and 12 months (12-month models are exploratory)

> **For research and educational use only.** Estimates describe groups of similar patients. They are not intended to guide decisions for an individual patient, including decisions to limit or withdraw life-sustaining treatment.

## Models

| Model set | Consciousness measure | Status |
|---|---|---|
| AJOU-Adapted (primary) | Total GCS | Externally validated, without refitting, in CENTER-TBI |
| AJOU-Base (additional) | Five-level level of consciousness + manual motor test (quadriparesis) | Internal development only |

Each set has three tiers for each outcome: **Clinical**, **Clinical + CT**, and **Full** (clinical + CT + laboratory), giving 24 models in total. Laboratory predictors enter as natural cubic splines (`splines::ns`, df = 4); values outside a model's boundary knots are set to the nearest boundary knot.

## How the calculator works

1. Indicate which assessments are available (GCS; level of consciousness; manual motor test).
2. Select one or more outcomes. Only the predictors needed for those outcomes are requested; predictors whose coefficients were shrunk to zero are not asked.
3. Indicate whether admission CT findings are available, and then whether laboratory results are available.
4. Results appear for each tier that has complete inputs, with external (AJOU-Adapted, CENTER-TBI) or internal (AJOU-Base) performance figures.

Everything runs in the browser from a single file (`index.html`) with the coefficients embedded. No data are sent or stored.

## Repository contents

| Path | Content |
|---|---|
| `index.html` | The calculator (single self-contained page) |
| `model_specifications/Additional_file_8_model_specifications.xlsx` | Complete specifications of all 24 models in one workbook (Additional file 8 of the article): model index, predictor matrix, coefficients, coding, spline knots, exact spline basis formulas, lookup table and a worked prediction template |
| `model_specifications/csv/<Model>/` | Original export files for each model: `*_coefficients.csv` (final penalized intercept and coefficients), `*_factors.csv` (categorical coding and reference categories), `*_spline.csv` (knots; Full models only) |
| `tests/` | Calculation engine (`core.js`), embedded model data (`data.json`) and a regression test against predictions computed independently in R |

The AJOU-Adapted 14-day CT model files were exported with an `_alt` suffix; the suffix has been removed here.

## Reproducing a prediction

Linear predictor: `LP = intercept + Σ coefficient × value`; probability: `1 / (1 + exp(−LP))`.
Spline terms: `ns(pmin(pmax(x, L), U), knots = c(k1, k2, k3), Boundary.knots = c(L, U))` with the knots in each `*_spline.csv` file. The workbook's `Spline_basis` sheet reproduces this basis without R (maximum difference 4×10⁻¹⁵).

Run the regression test with Node.js:

```
node tests/test_cases.js
```

## Citation

Jeon H, Kang H, et al. Development and external validation of prognostic models after anatomically defined moderate-to-severe traumatic brain injury. *Neurocritical Care* (under review).

Version 2.0, December 2026.
