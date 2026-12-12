import { FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Facility, FacilityDocument } from "@/lib/facility-management";
import ministryLogo from "@/assets/iraqi-health-ministry-logo.asset.json";

export function FacilityDocumentPreview({ facility, document }: { facility: Facility; document: FacilityDocument }) {
  return <section>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
      <h2 className="text-sm font-semibold">معاينة الوثيقة</h2>
      <Button variant="outline" onClick={() => window.print()}><Printer />طباعة المسودة</Button>
    </div>
    <article className="facility-print border border-border bg-surface p-6 text-sm leading-7">
      <header className="flex flex-wrap justify-between gap-4 border-b-2 border-primary pb-4">
        <div><p>جمهورية العراق</p><p className="font-semibold">وزارة الصحة</p><p>{facility.directorate}</p><p>{facility.name}</p></div>
        <div className="flex items-center gap-3 text-primary"><img src={ministryLogo.url} alt="شعار وزارة الصحة العراقية" className="h-20 w-20 object-contain" /><span>UR-SEHR<br />مسودة إدارية</span></div>
      </header>
      <p className="my-4 border border-warning p-2 text-center font-semibold text-warning">نموذج تجريبي غير رسمي — غير صالح للاعتماد أو الاستخدام الطبي</p>
      <div className="flex flex-wrap justify-between gap-2 text-xs"><span>رقم المسودة: {document.id}</span><span>التاريخ: {document.date}</span></div>
      <h3 className="my-6 text-center text-xl font-semibold">{document.kind}</h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt>اسم المراجع</dt><dd>{document.patient}</dd><dt>الرقم الصحي</dt><dd dir="ltr" className="text-right">{document.healthId}</dd>
        <dt>المنشأة</dt><dd>{facility.name} — {facility.province}</dd>
        {document.kind !== "بطاقة صحية" && <><dt>الطبيب المعالج</dt><dd>{document.clinician}</dd></>}
        {document.kind === "إجازة صحية" && <><dt>مدة الإجازة المطلوبة</dt><dd>{document.days} يومًا — تبدأ في {document.date}</dd></>}
      </dl>
      <p className="my-6 whitespace-pre-wrap break-words">{document.body}</p>
      <div className="mt-10 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <div><FileText className="mb-2 h-5 w-5 text-muted-foreground" /><p>توقيع الطبيب / المخوّل</p><p className="text-xs text-muted-foreground">غير موقّع — بانتظار الاعتماد</p></div>
        <div className="border border-dashed border-border p-3 text-center"><p>موضع ختم الدائرة</p><p className="text-xs text-muted-foreground">غير مختوم — الشعار للعرض ولا يعني اعتماد الوثيقة</p></div>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">لا تحمل هذه المسودة توقيعًا رقميًا أو ختمًا رسميًا، ولا تُنشئ بطاقة وطنية معتمدة أو إجازة نافذة.</p>
    </article>
  </section>;
}