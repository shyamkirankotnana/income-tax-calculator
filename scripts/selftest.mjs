import { readFileSync, existsSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { createHash } from "node:crypto";
import { runSelfTests, summaryLine, logSelfTests } from "../src/js/selftest.js";

const root = new URL("../", import.meta.url);
const LOGIC = ["tax-rules.js", "calc.js"];
let failed = false;

function loadCalc(dir) {
  const ctx = { console };
  ctx.window = ctx;
  createContext(ctx);
  LOGIC.forEach((f) => runInContext(readFileSync(new URL(dir + f, root), "utf8"), ctx, { filename: f }));
  if (!ctx.TaxCalc || !ctx.TAX_RULES_2026_27) throw new Error("Logic globals missing in " + dir);
  return ctx.TaxCalc;
}

function runFrom(dir) {
  console.log("\n== " + dir + " ==");
  const results = runSelfTests(loadCalc(dir));
  logSelfTests(results);
  if (!summaryLine(results).startsWith("SELFTEST PASS")) failed = true;
}

const hash = (p) => createHash("sha256").update(readFileSync(new URL(p, root))).digest("hex");

runFrom("public/logic/");

if (existsSync(new URL("dist/index.html", root))) {
  runFrom("dist/logic/");
  LOGIC.forEach((f) => {
    const same = hash("public/logic/" + f) === hash("dist/logic/" + f);
    console.log((same ? "OK  " : "BAD ") + "dist/logic/" + f + " byte-identical to public/logic/" + f);
    if (!same) failed = true;
  });
  const html = readFileSync(new URL("dist/index.html", root), "utf8");
  const iRules = html.indexOf('<script src="./logic/tax-rules.js"></script>');
  const iCalc = html.indexOf('<script src="./logic/calc.js"></script>');
  const iModule = html.indexOf('type="module"');
  const order = iRules !== -1 && iCalc > iRules && iModule > iCalc;
  console.log((order ? "OK  " : "BAD ") + "dist/index.html loads classic logic scripts before the module script");
  if (!order) failed = true;
}

if (failed) {
  console.error("\nSELFTEST FAILED");
  process.exit(1);
}
