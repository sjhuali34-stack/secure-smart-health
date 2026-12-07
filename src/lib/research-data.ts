import { z } from "zod";
import { CENSUS, recordedRate } from "./population";

export const PROV = ["بغداد", "البصرة", "نينوى", "أربيل", "النجف", "كربلاء", "السليمانية", "دهوك", "كركوك", "ديالى", "الأنبار", "صلاح الدين", "بابل", "واسط", "ذي قار", "ميسان", "المثنى", "القادسية"];
export const DX = [
  "سكري نوع 2", "ارتفاع ضغط الدم", "ربو", "إنفلونزا موسمية", "فقر الدم", "أمراض القلب",
  "سرطان الثدي", "سرطان الرئة", "فشل كلوي مزمن", "جلطة دماغية", "التهاب الكبد الفيروسي", "سل رئوي",
  "حمى الضنك", "حصبة", "كوليرا", "التهاب رئوي", "اضطرابات الغدة الدرقية", "سمنة مفرطة",
  "اكتئاب", "إسهال حاد لدى الأطفال", "داء الليشمانيات", "حوادث وإصابات",
];
export const AGES = ["0-17", "18-39", "40-59", "60+"];
export const OUTCOMES = ["تعافٍ", "مزمن", "تنويم", "وفاة"] as const;
export type Rec = { code: string; gender: "ذكر" | "أنثى"; ageGroup: string; province: string; diagnosis: string; vaccinated: boolean; year: number; outcome: typeof OUTCOMES[number]; deathCause: string };
export const filtersSchema = z.object({
  province: z.string().refine(v => !v || PROV.includes(v)),
  diagnosis: z.string().refine(v => !v || DX.includes(v)),
  gender: z.string().refine(v => ["", "ذكر", "أنثى"].includes(v)),
  ageGroup: z.string().refine(v => !v || AGES.includes(v)),
  year: z.string().refine(v => ["", "2022", "2023", "2024", "2025", "2026"].includes(v)),
}).strict();
export type ResearchFilters = z.infer<typeof filtersSchema>;
// Relative mortality weight per diagnosis (synthetic).
const LETHAL: Record<string, number> = { "سرطان الرئة": 0.3, "سرطان الثدي": 0.15, "جلطة دماغية": 0.2, "أمراض القلب": 0.15, "فشل كلوي مزمن": 0.12, "سل رئوي": 0.06, "التهاب رئوي": 0.06, "حوادث وإصابات": 0.08, "كوليرا": 0.04, "التهاب الكبد الفيروسي": 0.05 };
const CAUSE: Record<string, string> = { "أمراض القلب": "احتشاء عضلة القلب", "جلطة دماغية": "سكتة دماغية", "سرطان الرئة": "أورام خبيثة", "سرطان الثدي": "أورام خبيثة", "فشل كلوي مزمن": "فشل كلوي", "سل رئوي": "أمراض معدية", "التهاب رئوي": "أمراض تنفسية", "كوليرا": "أمراض معدية", "التهاب الكبد الفيروسي": "فشل كبدي", "حوادث وإصابات": "حوادث وإصابات" };
function seeded(n: number) { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
export const DATA: Rec[] = (() => {
  const r = seeded(42);
  return Array.from({ length: 4000 }, (_, i) => {
    const diagnosis = DX[Math.floor(r() * DX.length)]!;
    const ageGroup = AGES[Math.floor(r() * 4)]!;
    const deathP = (LETHAL[diagnosis] ?? 0.01) * (ageGroup === "60+" ? 1.8 : ageGroup === "0-17" ? 0.5 : 1);
    const roll = r();
    const outcome: Rec["outcome"] = roll < deathP ? "وفاة" : (["تعافٍ", "مزمن", "تنويم"] as const)[Math.floor(r() * 3)]!;
    return {
      code: `ANON-${(100000 + i * 37).toString(36).toUpperCase()}`,
      gender: r() > 0.5 ? "ذكر" : "أنثى", ageGroup,
      province: PROV[Math.floor(r() * PROV.length)]!, diagnosis,
      vaccinated: r() > 0.3, year: 2022 + Math.floor(r() * 5), outcome,
      deathCause: outcome === "وفاة" ? (CAUSE[diagnosis] ?? "مضاعفات " + diagnosis) : "",
    };
  });
})();
export function filterResearch(f: ResearchFilters) {
  return DATA.filter(r => (!f.province || r.province === f.province) && (!f.diagnosis || r.diagnosis === f.diagnosis) &&
    (!f.gender || r.gender === f.gender) && (!f.ageGroup || r.ageGroup === f.ageGroup) && (!f.year || String(r.year) === f.year));
}
export function researchContext(f: ResearchFilters) {
  const rows = filterResearch(f);
  const counts = (list: Rec[], key: keyof Rec) => Object.fromEntries([...new Set(list.map(r => String(r[key])))].map(v => [v, list.filter(r => String(r[key]) === v).length]));
  const deaths = rows.filter(r => r.outcome === "وفاة");
  const byDx: Record<string, { total: number; outcome: Record<string, number>; province: Record<string, number> }> = {};
  for (const r of rows) {
    const d = (byDx[r.diagnosis] ??= { total: 0, outcome: {}, province: {} });
    d.total++; d.outcome[r.outcome] = (d.outcome[r.outcome] ?? 0) + 1; d.province[r.province] = (d.province[r.province] ?? 0) + 1;
  }
  return { source: "بيانات تجريبية مولّدة، وليست سجلات مواطنين حقيقية", filters: f, total: rows.length,
    populationReference: { ...CENSUS, denominator: recordedRate(0, f.province)?.population, scope: f.province || "العراق", note: "مقام إجمالي السكان ثابت لتعداد 2024؛ ليس مقام الجنس أو العمر، ولا تقديرًا لسكان سنة أخرى. السليمانية تشمل حلبجة." },
    recordedCasesRate: recordedRate(rows.length, f.province),
    diagnosisPopulationRates: Object.fromEntries(Object.entries(byDx).map(([dx, value]) => [dx, recordedRate(value.total, f.province)])),
    provincePopulationRates: Object.fromEntries(Object.entries(counts(rows, "province")).map(([province, cases]) => [province, recordedRate(cases, province)])),
    registeredDiagnoses: DX, registeredProvinces: PROV,
    vaccinated: rows.filter(r => r.vaccinated).length,
    percentVaccinated: rows.length ? Math.round(rows.filter(r => r.vaccinated).length / rows.length * 100) : 0,
    deaths: deaths.length, deathCauses: counts(deaths, "deathCause"), deathsByGender: counts(deaths, "gender"), deathsByAge: counts(deaths, "ageGroup"),
    diagnosis: counts(rows, "diagnosis"), province: counts(rows, "province"), ageGroup: counts(rows, "ageGroup"),
    gender: counts(rows, "gender"), year: counts(rows, "year"), outcome: counts(rows, "outcome"),
    perDiagnosis: byDx,
  };
}
