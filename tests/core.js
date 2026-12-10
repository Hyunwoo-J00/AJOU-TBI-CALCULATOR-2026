/* AJOU TBI model engine: pure functions, no DOM. */
const AGE_MAX = 90; /* ages above 90 are used as 90, as in model development and validation */
const PRED_OF = t => {
  if (t === "Age") return "age";
  if (t === "arr_GCS_derived") return "gcs";
  if (t.startsWith("arr_status")) return "loc";
  if (t.startsWith("InjuryHx.InjCause")) return "cause";
  if (t.startsWith("Upper_Lower")) return "quad";
  if (t.startsWith("arr_pp_size")) return "mydr";
  if (t.startsWith("arr_pp_prompt")) return "plr";
  if (t.startsWith("head_neck_AIS")) return "ais";
  if (t.startsWith("ns(")) return t.slice(3, t.indexOf(","));
  const m = { EDHpresent: "edh", SAHpresent: "sah", DAIpresent: "dai", contusionpresent: "contusion",
    IVHpresent: "ivh", MidlineShiftpresent: "mls", basal_cistern_compressionpresent: "cistern",
    facial_fracturepresent: "facial" };
  if (m[t]) return m[t];
  throw new Error("unknown term " + t);
};
const required = mod => [...new Set(mod.terms.filter(x => x[1] !== 0).map(x => PRED_OF(x[0])))];
const basis = (sp, x) => {
  const v = Math.min(Math.max(x, sp.L), sp.U);
  const t = (v - sp.L) / (sp.U - sp.L);
  let k = 0;
  for (let i = 1; i < 4; i++) if (t >= sp.s[i]) k = i;
  const d = t - sp.s[k];
  return sp.a.map(a => a[4 * k] + a[4 * k + 1] * d + a[4 * k + 2] * d * d + a[4 * k + 3] * d * d * d);
};
const xval = (t, v, mod, cache) => {
  if (t === "Age") return Math.min(v.age, AGE_MAX);
  if (t === "arr_GCS_derived") return v.gcs;
  if (t.startsWith("arr_status")) return v.loc === t.slice(10) ? 1 : 0;
  if (t.startsWith("InjuryHx.InjCause")) return v.cause === t.slice(17) ? 1 : 0;
  if (t.startsWith("head_neck_AIS")) return String(v.ais) === t.slice(-1) ? 1 : 0;
  if (t.startsWith("ns(")) {
    const lab = PRED_OF(t), j = +t.slice(-1) - 1;
    if (!cache[lab]) cache[lab] = basis(mod.spl[lab], v[lab]);
    return cache[lab][j];
  }
  return v[PRED_OF(t)] === "yes" ? 1 : 0;
};
const isSet = x => x !== undefined && x !== null && x !== "" && !(typeof x === "number" && Number.isNaN(x));
const predict = (mod, v) => {
  const miss = required(mod).filter(p => !isSet(v[p]));
  if (miss.length) return { miss };
  const cache = {};
  let lp = mod.b0;
  for (const [t, b] of mod.terms) if (b !== 0) lp += b * xval(t, v, mod, cache);
  const clipped = Object.entries(mod.spl)
    .filter(([lab, sp]) => required(mod).includes(lab) && (v[lab] < sp.L || v[lab] > sp.U))
    .map(([lab, sp]) => ({ lab, from: v[lab], to: Math.min(Math.max(v[lab], sp.L), sp.U) }));
  if (required(mod).includes("age") && v.age > AGE_MAX) clipped.unshift({ lab: "age", from: v.age, to: AGE_MAX });
  return { lp, p: 1 / (1 + Math.exp(-lp)), clipped };
};
if (typeof module !== "undefined") module.exports = { AGE_MAX, PRED_OF, required, basis, predict };
