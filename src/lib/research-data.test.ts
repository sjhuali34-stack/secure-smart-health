import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { DATA, filterResearch, filtersSchema, researchContext } from "./research-data";
const all = { province: "", diagnosis: "", gender: "", ageGroup: "", year: "" } as const;
describe("Research answer scope", () => {
  test("uses only filtered displayed results", () => {
    const f = { ...all, province: "بغداد", year: "2024" as const };
    const expected = DATA.filter(r => r.province === "بغداد" && r.year === 2024);
    assert.ok(expected.length > 0);
    assert.deepEqual(filterResearch(f), expected);
    assert.equal(researchContext(f).total, expected.length);
    assert.deepEqual(Object.keys(researchContext(f).province), ["بغداد"]);
  });
  test("sends no identifiers to the model", () => {
    const c = JSON.stringify(researchContext(all));
    for (const key of ["name", "nationalId", "phone", "address", "code", "ANON-"]) assert.ok(!c.includes(key));
    assert.equal(filtersSchema.safeParse({ ...all, name: "patient" }).success, false);
  });
  test("unregistered condition is rejected and deaths carry a cause", () => {
    assert.equal(filtersSchema.safeParse({ ...all, diagnosis: "مرض وهمي" }).success, false);
    assert.ok(!researchContext(all).registeredDiagnoses.includes("مرض وهمي"));
    const deaths = DATA.filter(r => r.outcome === "وفاة");
    assert.ok(deaths.length > 0 && deaths.every(r => r.deathCause));
    assert.equal(researchContext(all).deaths, deaths.length);
  });
});
