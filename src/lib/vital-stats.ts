import { PROV } from "./research-data";
// Synthetic national vital statistics (demo only).
function seeded(n: number) { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const r = seeded(7);
export const BIRTHS = PROV.map((p) => { const base = 4000 + Math.floor(r() * 26000); const m = Math.round(base * (0.5 + r() * 0.04)); return { province: p, male: m, female: base - m }; });
export const DEATH_CAUSES = [
  ["أمراض القلب والأوعية", 31], ["أورام خبيثة", 14], ["سكتة دماغية", 11], ["حوادث مرور وإصابات", 9],
  ["أمراض تنفسية", 7], ["سكري ومضاعفاته", 6], ["فشل كلوي", 5], ["أمراض معدية", 4], ["وفيات حديثي الولادة", 6], ["أخرى", 7],
] as const;
export const TOTAL_DEATHS = 148230;
