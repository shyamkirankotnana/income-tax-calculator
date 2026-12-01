export const INPUT_FIELDS = [
  "age", "grossSalary", "basicDa", "hraReceived", "rentPaid", "metro",
  "otherIncome", "employerNps", "professionalTax",
  "sec80C", "sec80CCD1B", "sec80DSelf", "sec80DParents", "parentsSenior",
  "homeLoanInterest", "savingsInterest", "otherDeductions"
];

export const DEFAULTS = {
  age: "below60", grossSalary: 0, basicDa: 0, hraReceived: 0, rentPaid: 0, metro: false,
  otherIncome: 0, employerNps: 0, professionalTax: 0,
  sec80C: 0, sec80CCD1B: 0, sec80DSelf: 0, sec80DParents: 0, parentsSenior: false,
  homeLoanInterest: 0, savingsInterest: 0, otherDeductions: 0
};

export const $ = (id) => document.getElementById(id);

export function readInputs() {
  const inputs = {};
  INPUT_FIELDS.forEach((k) => {
    const el = $(k);
    if (!el) return;
    if (el.type === "checkbox") inputs[k] = el.checked;
    else if (el.tagName === "SELECT") inputs[k] = el.value;
    else inputs[k] = el.value === "" ? 0 : Number(el.value);
  });
  return inputs;
}

export function writeInputs(obj) {
  INPUT_FIELDS.forEach((k) => {
    if (!(k in obj)) return;
    const el = $(k);
    if (!el) return;
    const v = obj[k];
    if (el.type === "checkbox") el.checked = (v === true || v === "true" || v === "1");
    else el.value = v;
  });
}

let urlTimer = null;
export function scheduleUrlUpdate(inputs) {
  if (urlTimer) clearTimeout(urlTimer);
  urlTimer = setTimeout(() => writeUrl(inputs), 400);
}

export function writeUrl(inputs) {
  try {
    const params = new URLSearchParams();
    Object.keys(inputs).forEach((k) => {
      const v = inputs[k];
      if (v === "" || v === 0 || v === false || v === null || v === undefined) return;
      params.set(k, String(v));
    });
    const qs = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
  } catch (e) { /* ignore */ }
}

export function readUrl() {
  const params = new URLSearchParams(window.location.search);
  if (!params.toString()) return null;
  const obj = {};
  params.forEach((v, k) => { obj[k] = v; });
  return obj;
}
