import { it as test } from "node:test";
import assert from "node:assert/strict";
import { departmentTemplate, validDepartment, validDocument } from "./facility-management";

test("hospital offers the requested departments", () => {
  const names = departmentTemplate("public-hospital").map(d => d.name);
  for (const name of ["قسم الطوارئ", "الجناح العام", "الجناح الخاص", "المختبر", "قسم الأشعة", "وحدة الأسنان", "الصيدلة", "الذاتية / الموارد البشرية"]) assert.ok(names.includes(name));
});
test("health house starts with primary care rather than hospital wards", () => {
  const names = departmentTemplate("health-house").map(d => d.name);
  assert.ok(names.includes("الرعاية الأساسية"));
  assert.ok(!names.includes("الجناح الخاص"));
});
test("occupied beds cannot exceed capacity", () => {
  const d = { id: "1", name: "الجناح العام", status: "active" as const, staff: 4, beds: 5, occupied: 5 };
  assert.equal(validDepartment(d), true);
  assert.equal(validDepartment({ ...d, occupied: 6 }), false);
  assert.equal(validDepartment({ ...d, staff: -1 }), false);
});
test("leave draft requires a clinician, reason and positive integer days", () => {
  const d = { kind: "إجازة صحية" as const, patient: "مراجع تجريبي", healthId: "DEMO", clinician: "طبيب تجريبي", body: "راحة", days: 3 };
  assert.equal(validDocument(d), true);
  assert.equal(validDocument({ ...d, days: 0 }), false);
  assert.equal(validDocument({ ...d, clinician: "" }), false);
  assert.equal(validDocument({ ...d, body: "" }), false);
});