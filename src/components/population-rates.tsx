import { CENSUS, formatRate, recordedRate } from "@/lib/population";

export function PopulationNote({ province = "" }: { province?: string }) {
  const rate = recordedRate(0, province);
  return <div className="mb-4 border-r-4 border-primary bg-accent/40 p-4 text-xs leading-6">
    <p className="font-semibold">مقام السكان: {rate?.population.toLocaleString("en-US")} نسمة — {province || "العراق"}، تعداد ٢٠٢٤ النهائي</p>
    <p>المعدل = الحالات المطابقة ÷ إجمالي السكان × ١٠٠٬٠٠٠. الحالات تجريبية وغير ممثلة للسكان؛ هذا معدل تسجيل تجريبي وليس تقديرًا للانتشار الحقيقي. السنة والجنس والعمر يصفّون الحالات فقط، ولا يغيّرون مقام السكان؛ جمع السنوات ليس معدلًا سنويًا.</p>
    {province === "السليمانية" && <p>يشمل المقام حلبجة لمطابقة تقسيم المحافظات في العينة.</p>}
    <a className="text-primary underline" href={CENSUS.source} target="_blank" rel="noreferrer">وزارة التخطيط — النتائج النهائية (٢٦ نوفمبر ٢٠٢٥)</a>
    {" · "}<a className="text-primary underline" href={CENSUS.governorateSource} target="_blank" rel="noreferrer">جدول سكان المحافظات</a>
  </div>;
}

export function PopulationRates({ data, province = "", byProvince = false }: { data: [string, number][]; province?: string; byProvince?: boolean }) {
  return <div className="divide-y divide-border">
    {data.map(([name, cases]) => <div key={name} className="flex flex-wrap justify-between gap-2 py-3 text-xs">
      <span className="font-medium">{name}</span><span className="text-muted-foreground">{cases} حالة — {formatRate(cases, byProvince ? name : province)}</span>
    </div>)}
    {!data.length && <p className="py-4 text-xs text-muted-foreground">لا توجد حالات مسجلة ضمن التصفية الحالية.</p>}
  </div>;
}