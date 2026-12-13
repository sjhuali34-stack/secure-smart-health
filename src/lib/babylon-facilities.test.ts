import { it as test } from "node:test";
import assert from "node:assert/strict";
import { allocateTotal, babylonFacilities, addBabylonDemo, BABYLON_PUBLIC_HOSPITALS } from "./babylon-facilities";
import { validDepartment, EMPTY_FACILITIES } from "./facility-management";

test("allocation preserves totals", () => { assert.deepEqual(allocateTotal(5, [1, 1, 1]).reduce((a, b) => a + b), 5); });
test("public hospitals keep PDF beds and occupancy", () => {
  const all = babylonFacilities();
  BABYLON_PUBLIC_HOSPITALS.forEach(([name, , , beds, occ]) => {
    const h = all.find(f => f.name === name)!;
    assert.equal(h.departments.reduce((n, d) => n + d.beds, 0), beds);
    assert.equal(h.departments.reduce((n, d) => n + d.occupied, 0), occ);
    assert.ok(h.departments.every(validDepartment));
  });
  const pub = all.filter(f => f.bedReference === "2020-pdf");
  assert.equal(pub.reduce((n, f) => n + f.departments.reduce((m, d) => m + d.beds, 0), 0), 2900);
  assert.equal(all.length, 50);
});
test("hospital daily visitors are in the thousands and demo add is idempotent", () => {
  const all = babylonFacilities().filter(f => f.kind.includes("hospital"));
  assert.ok(all.every(f => f.departments.reduce((n, d) => n + (d.dailyCases ?? 0), 0) >= 1000));
  const once = addBabylonDemo(EMPTY_FACILITIES);
  assert.equal(addBabylonDemo(once).facilities.length, once.facilities.length);
});
