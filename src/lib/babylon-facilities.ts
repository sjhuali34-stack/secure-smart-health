import { departmentTemplate, type Facility, type FacilityState } from "./facility-management";

// Exact per-hospital capacities and rounded occupied counts from the uploaded PDF.
export const BABYLON_PUBLIC_HOSPITALS = [
  ["مستشفى الحلة التعليمي", "الحلة", "عام (تعليمي)", 447, 251],
  ["مستشفى مرجان التعليمي", "الحلة", "صدرية", 380, 213],
  ["مستشفى بابل للنسائية والأطفال", "الحلة", "نسائية وأطفال", 400, 224],
  ["مستشفى النور للأطفال", "الحلة", "أطفال", 102, 57],
  ["مستشفى الإمام الصادق التعليمي", "الحلة", "عام (تعليمي)", 503, 282],
  ["مستشفى الكفل العام", "الكفل", "عام", 85, 48],
  ["مستشفى المحاويل العام", "المحاويل", "عام", 200, 112],
  ["مستشفى الإمام علي العام", "ناحية المشروع", "عام", 61, 34],
  ["مستشفى الهاشمية العام", "الهاشمية", "عام", 182, 102],
  ["مستشفى القاسم العام", "ناحية القاسم", "عام", 164, 92],
  ["مستشفى الشوملي العام", "الشوملي", "عام", 74, 42],
  ["مستشفى المسيب العام", "المسيب", "عام", 72, 40],
  ["مستشفى ابن سيف للأطفال", "المسيب", "أطفال", 50, 28],
  ["مستشفى الزهراء للنسائية والتوليد", "المسيب", "نسائية وتوليد", 58, 33],
  ["مستشفى الإسكندرية العام", "الإسكندرية", "عام", 122, 68],
] as const;

// Cumulative rounding conserves integer totals, including very small capacities.
export function allocateTotal(total: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((n, w) => n + w, 0);
  if (!Number.isInteger(total) || total < 0 || sum <= 0 || weights.some(w => w < 0)) throw new Error("Invalid allocation");
  let cumulative = 0;
  let previous = 0;
  return weights.map(w => {
    cumulative += w;
    const current = Math.round(total * cumulative / sum);
    const value = current - previous;
    previous = current;
    return value;
  });
}

const bedNames = ["قسم الطوارئ", "الجناح العام", "الجناح الخاص", "الإنعاش المركزي", "الإنعاش الرئوي"];
const workloadNames = ["قسم الطوارئ", "الجناح العام", "الجناح الخاص", "غرف العمليات", "الإنعاش المركزي", "الإنعاش الرئوي", "العيادات الاستشارية", "قسم الأشعة", "المختبر"];

function hospital(id: string, name: string, location: string, specialty: string, beds: number, occupied: number, daily: number, privateHospital = false): Facility {
  const capacity = allocateTotal(beds, [12, 60, 12, 10, 6]);
  // Allocate occupancy against capacity, not independently, to prevent overflow.
  const occupancy = allocateTotal(occupied, capacity);
  const workload = allocateTotal(daily, [24, 5, 2, 3, 2, 1, 33, 12, 18]);
  return {
    id, name, location, specialty, province: "بابل", directorate: "دائرة صحة بابل — نموذج تجريبي",
    kind: privateHospital ? "private-hospital" : "public-hospital", demoSource: "babylon-pdf",
    bedReference: privateHospital ? "assumed" : "2020-pdf",
    departments: departmentTemplate(privateHospital ? "private-hospital" : "public-hospital").map(d => {
      const bi = bedNames.indexOf(d.name);
      const wi = workloadNames.indexOf(d.name);
      return { ...d, status: "active", beds: capacity[bi] ?? 0, occupied: occupancy[bi] ?? 0, dailyCases: workload[wi] ?? 0, staff: bi >= 0 ? Math.max(8, Math.round((capacity[bi] ?? 0) * 0.6)) : 12 };
    }),
  };
}

const privateNames = ["مستشفى السلام الأهلي", "مستشفى الكرعاوي الأهلي", "مستشفى الضامن (AL-DHAMIN)", "مستشفى الفياء الأهلي", "مستشفى طبية للجراحة التخصصية", "مستشفى الحياة الأهلي", "مستشفى بابل الأهلي"];
const specialistNames = ["مجمع البتول الطبي التخصصي", "مجمع الرافدين الطبي التخصصي", "مجمع طبي (شارع المكاتب)", "المركز التخصصي الأول لطب الأسنان في بابل", "المركز التخصصي الثاني لطب الأسنان", "مركز بابل التخصصي للتأهيل الطبي", "مركز سواك التخصصي للأسنان", "العيادة التخصصية لطب الأسنان", "Dentist Surgery And Care Center"];
const centers = [
  ["المركز الصحي لمنطقة نادر", "الحلة"], ["مركز صحي شهداء نادر النموذجي", "الحلة"], ["مركز صحي القاضية", "الحلة"], ["مركز صحي الإسكان", "الحلة"], ["مركز صحي الزهراء", "الحلة"],
  ["مركز صحي المحاويل", "المحاويل"], ["مركز صحي المحاويل النموذجي / المستوصف", "حي الزهراء — المحاويل"], ["المركز الصحي — المحاويل", "المحاويل (MGC2+G86)"], ["مفرزة مركز صحي المحاويل النموذجي", "المحاويل"],
  ["مركز الرعاية الأولية (الشارع الجديد)", "المسيب"], ["مركز صحي المهناوية — قطاع المسيب", "المهناوية"], ["مركز صحي المعهد التقني", "مشروع المسيب"], ["مركز رعاية أولية في حي المعلمين", "المسيب"],
  ["مركز صحي — الهاشمية", "الهاشمية (QF8+Q4CX)"], ["مركز صحي تونس للرعاية الأولية", "الهاشمية"], ["مركز صحي الكفل الرئيسي", "الكفل"], ["مركز صحي ذي الكفل النموذجي", "قرية أقطاب — الكفل"], ["مركز صحي — الكفل", "الكفل (782X+7G6)"], ["مركز صحي الشوملي", "الشوملي"],
] as const;

function outpatient(id: string, name: string, location: string, specialist: boolean, index: number): Facility {
  const kind = specialist ? "specialist-center" : "main-center";
  const departments = departmentTemplate(kind);
  const daily = allocateTotal(250 + index * 15, departments.map(() => 1));
  return { id, name, location, kind, specialty: specialist ? "عيادات / خدمات تخصصية — تصنيف تجريبي" : "رعاية صحية أولية — تصنيف تجريبي", province: "بابل", directorate: "دائرة صحة بابل — نموذج تجريبي", demoSource: "babylon-pdf", bedReference: "none", departments: departments.map((d, i) => ({ ...d, status: "active", staff: 6, dailyCases: daily[i] ?? 0 })) };
}

export function babylonFacilities(): Facility[] {
  return [
    ...BABYLON_PUBLIC_HOSPITALS.map(([name, location, specialty, beds, occupied], i) => hospital(`babylon-public-${i}`, name, location, specialty, beds, occupied, 1200 + beds * 4)),
    ...privateNames.map((name, i) => hospital(`babylon-private-${i}`, name, "الحلة", "أهلي — تصنيف الملف غير رسمي", 40 + i * 10, Math.round((40 + i * 10) * 0.561), 1000 + i * 100, true)),
    ...specialistNames.map((name, i) => outpatient(`babylon-specialist-${i}`, name, "الحلة", true, i)),
    ...centers.map(([name, location], i) => outpatient(`babylon-center-${i}`, name, location, false, i)),
  ];
}

export function addBabylonDemo(state: FacilityState): FacilityState {
  const existing = new Set(state.facilities.map(f => f.id));
  const additions = babylonFacilities().filter(f => !existing.has(f.id));
  return { ...state, facilities: [...state.facilities, ...additions], selectedId: state.selectedId || additions[0]?.id || "" };
}