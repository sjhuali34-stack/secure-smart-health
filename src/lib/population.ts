// Final 2024 census, announced by Ministry of Planning on 26 November 2025.
export const CENSUS = {
  year: 2024,
  published: "2025-11-26",
  total: 46118793,
  source: "https://mop.gov.iq/archives/35531",
  governorateSource: "https://www.citypopulation.de/en/iraq/admin/",
};
// Align with the dataset's 18-governorate geography: Halabja (113,926)
// remains combined with Sulaymaniyah (2,287,798), not omitted or double counted.
export const POPULATION: Record<string, number> = {
  "بغداد": 9780429, "البصرة": 3664168, "نينوى": 4261980,
  "أربيل": 2517534, "النجف": 1950833, "كربلاء": 1754065,
  "السليمانية": 2401724, "دهوك": 1599871, "كركوك": 2034627,
  "ديالى": 1934504, "الأنبار": 2004418, "صلاح الدين": 1774542,
  "بابل": 2482324, "واسط": 1644273, "ذي قار": 2499468,
  "ميسان": 1293636, "المثنى": 1043087, "القادسية": 1477310,
};
export function recordedRate(cases: number, province = "") {
  const population = province ? POPULATION[province] : CENSUS.total;
  if (!population || !Number.isFinite(cases) || cases < 0) return null;
  return { cases, population, percent: cases / population * 100, per100k: cases / population * 100000 };
}
export function formatRate(cases: number, province = "") {
  const rate = recordedRate(cases, province);
  return rate ? `${rate.per100k.toFixed(3)} لكل ١٠٠ ألف (${rate.percent.toFixed(6)}%)` : "مقام السكان غير متاح";
}