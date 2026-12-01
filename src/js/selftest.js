export const SELFTEST_CASES = [
  {
    name: "New, salary 12,75,000 -> total 0",
    inputs: { grossSalary: 1275000 },
    expect: { regime: "new", totalTax: 0, taxableIncome: 1200000 }
  },
  {
    name: "New, salary 13,00,000 -> total 26,000",
    inputs: { grossSalary: 1300000 },
    expect: { regime: "new", totalTax: 26000, taxableIncome: 1225000, slabTax: 63750 }
  },
  {
    name: "New, salary 20,00,000 -> total 1,92,400",
    inputs: { grossSalary: 2000000 },
    expect: { regime: "new", totalTax: 192400, taxableIncome: 1925000, slabTax: 185000 }
  },
  {
    name: "Old, below 60, 20,00,000 + 80C 1.5L + 80D 25K -> total 3,58,800",
    inputs: { age: "below60", grossSalary: 2000000, sec80C: 150000, sec80DSelf: 25000 },
    expect: { regime: "old", totalTax: 358800, taxableIncome: 1775000, slabTax: 345000 }
  },
  {
    name: "New, salary 60,00,000 -> total 15,52,980",
    inputs: { grossSalary: 6000000 },
    expect: { regime: "new", totalTax: 1552980, taxableIncome: 5925000, slabTax: 1357500, surcharge: 135750 }
  },
  {
    name: "New, taxable 50,10,000 via other income -> total 11,33,600",
    inputs: { grossSalary: 0, otherIncome: 5010000 },
    expect: { regime: "new", totalTax: 1133600, taxableIncome: 5010000, slabTax: 1083000, surcharge: 7000 }
  },
  {
    name: "Old, below 60, taxable 5,00,000 -> total 0",
    inputs: { age: "below60", grossSalary: 0, otherIncome: 500000 },
    expect: { regime: "old", totalTax: 0, taxableIncome: 500000 }
  },
  {
    name: "Old, below 60, taxable 5,50,000 -> total 23,400",
    inputs: { age: "below60", grossSalary: 0, otherIncome: 550000 },
    expect: { regime: "old", totalTax: 23400, taxableIncome: 550000 }
  },
  {
    name: "New, taxable 1,00,50,000 -> marginal relief at 1 crore -> total 30,03,520",
    inputs: { grossSalary: 0, otherIncome: 10050000 },
    expect: { regime: "new", totalTax: 3003520, taxableIncome: 10050000, slabTax: 2595000, surcharge: 293000 }
  },
  {
    name: "Old, below 60, taxable 5,20,00,000 -> marginal relief at 5 crore -> total 2,13,36,250",
    inputs: { age: "below60", grossSalary: 0, otherIncome: 52000000 },
    expect: { regime: "old", totalTax: 21336250, taxableIncome: 52000000, slabTax: 15412500, surcharge: 5103125 }
  }
];

export function runSelfTests(calc) {
  return SELFTEST_CASES.map((c) => {
    const fn = c.expect.regime === "new" ? calc.computeNew : calc.computeOld;
    const r = fn(c.inputs);
    const checks = [];
    Object.keys(c.expect).forEach((k) => {
      if (k === "regime") return;
      const exp = c.expect[k];
      const got = r[k];
      const ok = typeof exp === "number" ? Math.abs(got - exp) < 1 : got === exp;
      checks.push({ key: k, expected: exp, got, ok });
    });
    return { name: c.name, pass: checks.every((x) => x.ok), checks };
  });
}

export function summaryLine(results) {
  const passCount = results.filter((r) => r.pass).length;
  return (passCount === results.length ? "SELFTEST PASS " : "SELFTEST FAIL ") + passCount + "/" + results.length;
}

export function logSelfTests(results, log = console.log) {
  log("Income Tax Calculator — Self-test:");
  results.forEach((r) => {
    log((r.pass ? "PASS" : "FAIL") + " — " + r.name);
    if (!r.pass) log("  failing checks:", r.checks.filter((c) => !c.ok));
  });
  log(summaryLine(results));
}

export function renderSelfTests(container, results) {
  container.style.display = "block";
  let html = '<div class="st-head">' + summaryLine(results) + "</div>";
  results.forEach((r) => {
    html += (r.pass ? '<span class="pass">PASS</span>' : '<span class="fail">FAIL</span>') + " — " + r.name + "<br>";
    if (!r.pass) {
      r.checks.forEach((c) => {
        if (!c.ok) html += "&nbsp;&nbsp;&nbsp;&nbsp;" + c.key + ": expected " + c.expected + ", got " + c.got + "<br>";
      });
    }
  });
  html += "<br><strong>" + results.filter((r) => r.pass).length + " / " + results.length + " passed</strong>";
  container.innerHTML = html;
}
