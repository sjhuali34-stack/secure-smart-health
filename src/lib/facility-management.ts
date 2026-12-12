export const FACILITY_KINDS = [
  { id: "public-hospital", label: "مستشفى حكومي", detail: "عام أو تخصصي" },
  { id: "private-hospital", label: "مستشفى أهلي / خاص", detail: "عام أو تخصصي" },
  { id: "main-center", label: "مركز صحي رئيسي", detail: "رعاية صحية أولية" },
  { id: "sub-center", label: "مركز صحي فرعي", detail: "رعاية صحية أولية" },
  { id: "specialist-center", label: "مركز صحي تخصصي", detail: "خدمات تخصصية" },
  { id: "health-house", label: "بيت صحي", detail: "رعاية أساسية ووقاية" },
] as const;
export type FacilityKind = typeof FACILITY_KINDS[number]["id"];
export type Department = { id: string; name: string; status: "active" | "limited" | "closed"; staff: number; beds: number; occupied: number; dailyCases?: number };
export type Facility = { id: string; kind: FacilityKind; name: string; province: string; directorate: string; specialty: string; departments: Department[]; location?: string; demoSource?: "babylon-pdf"; bedReference?: "2020-pdf" | "assumed" | "none" };
export const DOCUMENT_KINDS = ["تقرير طبي", "إجازة صحية", "بطاقة صحية"] as const;
export type FacilityDocument = { id: string; facilityId: string; kind: typeof DOCUMENT_KINDS[number]; patient: string; healthId: string; date: string; clinician: string; body: string; days: number; status: "draft" | "pending" };
export type FacilityState = { facilities: Facility[]; selectedId: string; documents: FacilityDocument[] };
export const FACILITY_KEY = "ur-sehr-facility-admin-v1";
export const EMPTY_FACILITIES: FacilityState = { facilities: [], selectedId: "", documents: [] };
export function departmentTemplate(kind: FacilityKind): Department[] {
  const hospital = kind === "public-hospital" || kind === "private-hospital";
  const names = hospital
    ? ["قسم الطوارئ", "الجناح العام", "الجناح الخاص", "غرف العمليات", "الإنعاش المركزي", "الإنعاش الرئوي", "العيادات الاستشارية", "المختبر", "قسم الأشعة", "وحدة الأسنان", "الصيدلة", "الذاتية / الموارد البشرية", "السجلات والتقارير الطبية"]
    : kind === "health-house"
      ? ["الرعاية الأساسية", "صحة المجتمع والوقاية", "السجلات والبطاقات الصحية"]
      : ["الاستشارات الطبية", "المختبر", "وحدة الأسنان", "الصيدلة", "الأمومة والطفولة والتطعيم", "صحة المجتمع", "الذاتية / الموارد البشرية", "السجلات والبطاقات الصحية"];
  return names.map((name, i) => ({ id: `dept-${i}`, name, status: "closed", staff: 0, beds: 0, occupied: 0 }));
}
export function validDepartment(d: Department) {
  return Number.isInteger(d.staff) && d.staff >= 0 && Number.isInteger(d.beds) && d.beds >= 0 && Number.isInteger(d.occupied) && d.occupied >= 0 && d.occupied <= d.beds && (d.dailyCases === undefined || (Number.isInteger(d.dailyCases) && d.dailyCases >= 0));
}
export function validDocument(d: Pick<FacilityDocument, "kind" | "patient" | "healthId" | "body" | "days" | "clinician">) {
  return Boolean(d.patient.trim() && d.healthId.trim() && (d.kind === "بطاقة صحية" || (d.body.trim() && d.clinician.trim()))) && (d.kind !== "إجازة صحية" || (Number.isInteger(d.days) && d.days > 0));
}