import { it as test } from "node:test";
import assert from "node:assert/strict";
import { CENSUS, POPULATION, recordedRate, formatRate } from "./population";
import { researchContext } from "./research-data";

test("national rate uses final census population, not the 4000-record sample", () => {
  const rate = recordedRate(5);
  assert.equal(rate?.population, 46118793);
  assert.equal(rate?.percent, 5 / 46118793 * 100);
  assert.equal(Object.values(POPULATION).reduce((s, p) => s + p, 0), CENSUS.total);
});
test("five Babil cases remain below one percent using 2482324 residents", () => {
  const rate = recordedRate(5, "بابل");
  assert.equal(rate?.population, 2482324);
  assert.equal(rate?.percent, 5 / 2482324 * 100);
  assert.equal(rate?.per100k, 5 / 2482324 * 100000);
  assert.ok((rate?.percent ?? Infinity) < 1);
  assert.equal(formatRate(5, "بابل"), "0.201 لكل ١٠٠ ألف (0.000201%)");
});
test("unknown province does not silently use national population", () => {
  assert.equal(recordedRate(5, "غير مسجلة"), null);
});
test("AI rates use displayed cases and fixed geographic population after filtering", () => {
  const f = { province: "بابل", diagnosis: "اكتئاب", year: "2024", gender: "ذكر", ageGroup: "" };
  const c = researchContext(f);
  assert.equal(c.populationReference.denominator, 2482324);
  assert.equal(c.recordedCasesRate?.percent, c.total / 2482324 * 100);
  assert.equal(c.diagnosisPopulationRates["اكتئاب"]?.cases ?? 0, c.total);
});