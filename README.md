# AJOU TBI Prognosis Calculator (2026)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24708281.svg)](https://doi.org/10.5281/zenodo.24708281)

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

Each set has three tiers for each outcome: **Clinical**, **Clinical + CT**, and **Full** (clinical + CT + laboratory), giving 24 models in total. Age enters as a linear term; ages above 90 years are used as 90, as in model development and in external validation. Laboratory predictors enter as natural cubic splines (`splines::ns`, df = 4); values outside a model's boundary knots are set to the nearest boundary knot. The calculator shows a note whenever either rule is applied.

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

Linear predictor: `LP = intercept + Σ coefficient × value`, with age entered as `min(age, 90)`; probability: `1 / (1 + exp(−LP))`.
Spline terms: `ns(pmin(pmax(x, L), U), knots = c(k1, k2, k3), Boundary.knots = c(L, U))` with the knots in each `*_spline.csv` file. The workbook's `Spline_basis` sheet reproduces this basis without R (maximum difference 4×10⁻¹⁵).

Run the regression test with Node.js:

```
node tests/test_cases.js
```

## Citation

Hyunwoo Jeon, Hyungbi Kang, Eunji Lee, Jiseung Yang, Ana Mikolic, Tae Hoon Roh, Namkyu You, Se-Hyuk Kim, and the CENTER-TBI Participants and Investigators. *AJOU TBI Prognosis Calculator* (version 1.0.2). Zenodo; 2026. https://doi.org/10.5281/zenodo.24708281

The accompanying article is under review at *Neurocritical Care*. The DOI above always resolves to the latest version.

## Version history

- **1.0.2** (December 2026): ages above 90 years are used as 90, with an on-screen note, as in model development. The CENTER-TBI performance figures shown with the results were updated after the same age and laboratory truncation rules were applied to the validation cohort. The Additional file 8 workbook applies the same rules in its prediction template, and the penalty (λ) listed for the 14-day AJOU-Base models now matches the final refitted models; coefficients are unchanged. The regression test also checks both truncation rules.
- **1.0.1** (December 2026): license, Zenodo metadata and citation file added.
- **1.0** (December 2026): first release.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24708281.svg)](https://doi.org/10.5281/zenodo.24708281)

## License

MIT License, © 2026 AJOU TBI Research Group, Ajou University School of Medicine. See `LICENSE`. The repository contains model parameters only; no patient-level data are included.
