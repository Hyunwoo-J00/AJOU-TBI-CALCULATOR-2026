// Regression test: node tests/test_cases.js
// Reference probabilities were computed independently in R (splines::ns) from the model CSV files.
const { predict } = require("./core.js");
const D = require("./data.json");
const cases = [
  { name: "Example patient (invented)", v: { age: 55, loc: "Stupor", gcs: 9, cause: "1", quad: "no", mydr: "no", plr: "no", ais: 4, edh: "no", contusion: "yes", sah: "yes", ivh: "no", dai: "no", mls: "yes", cistern: "no", facial: "no", aPTT: 32, CRP: 1.2, Platelet: 180, AST: 45, Sodium: 139, "Alk.Phosphatase": 70, Albumin: 4.0, BUN: 16 }, ref: {"Adapted_12m_CT": 0.35320041991287, "Adapted_12m_Clinical": 0.270649365109405, "Adapted_12m_Full": 0.403989948284048, "Adapted_14d_CT": 0.0627768169598414, "Adapted_14d_Clinical": 0.0496483373611667, "Adapted_14d_Full": 0.0679144468090269, "Adapted_3m_CT": 0.415486507005553, "Adapted_3m_Clinical": 0.338005767762274, "Adapted_3m_Full": 0.405700144394801, "Adapted_6m_CT": 0.376126900173448, "Adapted_6m_Clinical": 0.306457551405714, "Adapted_6m_Full": 0.363707214958394, "Base_12m_CT": 0.26515077687575, "Base_12m_Clinical": 0.177565034320898, "Base_12m_Full": 0.359217654249739, "Base_14d_CT": 0.0506907465817011, "Base_14d_Clinical": 0.0365810378468833, "Base_14d_Full": 0.0546994422220416, "Base_3m_CT": 0.300668515109958, "Base_3m_Clinical": 0.235873218251298, "Base_3m_Full": 0.289280739782881, "Base_6m_CT": 0.31053186536201, "Base_6m_Clinical": 0.231992044858545, "Base_6m_Full": 0.288790409770968} },
];
let worst = 0;
for (const c of cases) for (const [id, p] of Object.entries(c.ref)) worst = Math.max(worst, Math.abs(predict(D.models[id], c.v).p - p));
console.log("max |difference| vs R:", worst);

// Truncation rules: ages above 90 are used as 90; laboratory values outside a model's
// boundary knots are used as the nearest boundary knot.
const base = cases[0].v;
const old = { ...base, age: 95, Platelet: 5, BUN: 200, Albumin: 5.5, CRP: 45, AST: 900, Sodium: 120, aPTT: 150, "Alk.Phosphatase": 10 };
let ruleWorst = 0, ruleFail = 0;
for (const [id, mod] of Object.entries(D.models)) {
  const r = predict(mod, old);
  const clamped = { ...old, age: 90 };
  for (const [lab, sp] of Object.entries(mod.spl)) clamped[lab] = Math.min(Math.max(old[lab], sp.L), sp.U);
  ruleWorst = Math.max(ruleWorst, Math.abs(r.p - predict(mod, clamped).p));
  if (!r.clipped.some(c => c.lab === "age" && c.to === 90)) ruleFail++;
  for (const lab of Object.keys(mod.spl)) if (!r.clipped.some(c => c.lab === lab)) ruleFail++;
}
console.log("max |difference| with truncation rules:", ruleWorst, "missing notes:", ruleFail);
process.exit(worst < 1e-9 && ruleWorst === 0 && ruleFail === 0 ? 0 : 1);
