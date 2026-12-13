import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, Hospital, Stethoscope, Home, Layers, FileText, Plus, Save, Users, BedDouble, ClipboardList, LayoutDashboard, Activity, Database } from "lucide-react";
import { toast } from "sonner";
import { RoleShell, Stat } from "@/components/role-shell";
import { Button } from "@/components/ui/button";
import { FacilityDocumentPreview } from "@/components/facility-document";
import { PROV } from "@/lib/research-data";
import { FACILITY_KINDS, FACILITY_KEY, EMPTY_FACILITIES, DOCUMENT_KINDS, departmentTemplate, validDepartment, validDocument, type FacilityKind, type FacilityState, type Department, type FacilityDocument } from "@/lib/facility-management";
import { addBabylonDemo } from "@/lib/babylon-facilities";

export const Route = createFileRoute("/authorities")({
  component: FacilityAdministration,
  head: () => ({ meta: [
    { title: "إدارة المنشآت الصحية | UR-SEHR" },
    { name: "description", content: "إدارة المستشفيات والمراكز والبيوت الصحية وأقسامها ومسودات التقارير والإجازات والبطاقات الصحية." },
    { property: "og:title", content: "إدارة المنشآت الصحية | UR-SEHR" },
    { property: "og:description", content: "إدارة الأقسام والموارد والوثائق الإدارية للمنشأة الصحية." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
});
const TABS = [
  { id: "hospitals", label: "لوحة المستشفيات", icon: LayoutDashboard },
  { id: "overview", label: "إدارة المنشأة", icon: Building2 },
  { id: "departments", label: "الأقسام والوحدات", icon: Layers },
  { id: "documents", label: "التقارير والوثائق", icon: FileText },
];
const field = "w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm";
const statusLabels = { active: "يعمل", limited: "خدمة محدودة", closed: "متوقف / غير مفعّل" };

function FacilityAdministration() {
  const [state, setState] = useState<FacilityState>(EMPTY_FACILITIES);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("overview");
  const [setup, setSetup] = useState(false);
  const [kind, setKind] = useState<FacilityKind | null>(null);
  const [name, setName] = useState("");
  const [province, setProvince] = useState("بغداد");
  const [directorate, setDirectorate] = useState("");
  const [specialty, setSpecialty] = useState("عام");
  const [departmentName, setDepartmentName] = useState("");
  const [selectedDoc, setSelectedDoc] = useState("");
  const [docKind, setDocKind] = useState<FacilityDocument["kind"]>("تقرير طبي");
  const [patient, setPatient] = useState("");
  const [healthId, setHealthId] = useState("");
  const [clinician, setClinician] = useState("");
  const [date, setDate] = useState("");
  const [body, setBody] = useState("");
  const [days, setDays] = useState(1);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(FACILITY_KEY);
      if (saved) {
        const parsed: FacilityState = JSON.parse(saved);
        if (Array.isArray(parsed.facilities) && Array.isArray(parsed.documents)) setState(parsed);
      }
    } catch { toast.error("تعذر قراءة البيانات المحفوظة محليًا"); }
    setDate(new Date().toISOString().slice(0, 10));
    setLoaded(true);
  }, []);
  function save(next: FacilityState) {
    try { localStorage.setItem(FACILITY_KEY, JSON.stringify(next)); setState(next); }
    catch { toast.error("تعذر حفظ التغييرات؛ مساحة الجهاز غير متاحة"); }
  }
  const facility = state.facilities.find(f => f.id === state.selectedId);
  const documents = state.documents.filter(d => d.facilityId === facility?.id);
  const document = documents.find(d => d.id === selectedDoc);
  const showSetup = setup || !facility;
  const beds = facility?.departments.reduce((n, d) => n + d.beds, 0) ?? 0;
  const occupied = facility?.departments.reduce((n, d) => n + d.occupied, 0) ?? 0;
  const hospitals = state.facilities.filter(f => f.kind === "public-hospital" || f.kind === "private-hospital");
  const sum = (fs: typeof hospitals, k: "beds" | "occupied" | "dailyCases") => fs.reduce((n, f) => n + f.departments.reduce((m, d) => m + (d[k] ?? 0), 0), 0);
  const daily = facility?.departments.reduce((n, d) => n + (d.dailyCases ?? 0), 0) ?? 0;
  const loadDemo = () => { save(addBabylonDemo(state)); setSetup(false); setTab("hospitals"); toast.success("أضيفت منشآت بابل التجريبية"); };
  function updateDepartment(id: string, patch: Partial<Department>) {
    if (!facility) return;
    const current = facility.departments.find(d => d.id === id);
    if (!current) return;
    const next = { ...current, ...patch };
    if (!validDepartment(next)) { toast.error("الأعداد صحيحة وغير سالبة، والمشغول لا يتجاوز عدد الأسرّة"); return; }
    save({ ...state, facilities: state.facilities.map(f => f.id === facility.id ? { ...f, departments: f.departments.map(d => d.id === id ? next : d) } : f) });
  }
  return <RoleShell icon={Hospital} title="الهيئات الصحية — إدارة المنشأة" subtitle={facility ? facility.name : "المستشفيات والمراكز الصحية والبيوت الصحية"} tabs={TABS} active={tab} onTab={setTab} roleId="authorities" reportKind="وثيقة منشأة">
    <p className="mb-4 border-r-4 border-warning bg-muted p-3 text-xs leading-6 text-muted-foreground">وضع تجريبي: الإعدادات والوثائق تحفظ على هذا الجهاز فقط ولا تتزامن بين المؤسسات. لا تدخل بيانات مرضى حقيقية؛ إصدار الوثائق الرسمية يتطلب صلاحيات واعتمادًا وتوقيعًا معتمدًا.</p>
    {!loaded ? <p>جارٍ فتح المنشأة…</p> : <>
      {facility && <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <label className="min-w-0 flex-1 text-xs">المنشأة الحالية<select aria-label="المنشأة الحالية" className={`${field} mt-1 max-w-md`} value={state.selectedId} onChange={e => { save({ ...state, selectedId: e.target.value }); setSelectedDoc(""); setSetup(false); }}>
          {state.facilities.map(f => <option key={f.id} value={f.id}>{f.name} — {f.province}</option>)}
        </select></label>
        <Button variant="outline" onClick={() => { setSetup(true); setKind(null); setName(""); }}><Plus />إضافة منشأة</Button>
        {!state.facilities.some(f => f.demoSource === "babylon-pdf") && <Button variant="secondary" onClick={loadDemo}><Database />إضافة منشآت بابل التجريبية</Button>}
      </div>}
      {showSetup ? <section className="space-y-5">
        {!facility && <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4"><p className="min-w-0 text-sm">جرّب منشآت بابل من الملف المرفوع (١٥ حكومي، ٧ أهلي، ٩ تخصصي، ١٩ مركزًا صحيًا) مع أعداد افتراضية.</p><Button onClick={loadDemo}><Database />إضافة منشآت بابل التجريبية</Button></div>}
        <h2 className="text-lg font-semibold">اختيار نوع المنشأة الصحية</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FACILITY_KINDS.map(k => { const Icon = k.id === "health-house" ? Home : k.id.includes("hospital") ? Hospital : Stethoscope;
            return <Button key={k.id} variant="outline" aria-pressed={kind === k.id} className={`h-auto min-h-24 justify-start whitespace-normal p-4 text-right ${kind === k.id ? "border-primary bg-accent" : ""}`} onClick={() => setKind(k.id)}>
              <Icon /><span><span className="block font-semibold">{k.label}</span><span className="mt-1 block text-xs text-muted-foreground">{k.detail}</span></span>
            </Button>;
          })}
        </div>
        {kind && <form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={e => {
          e.preventDefault();
          if (!name.trim() || !directorate.trim()) return;
          const item = { id: crypto.randomUUID(), kind, name: name.trim(), province, directorate: directorate.trim(), specialty, departments: departmentTemplate(kind) };
          save({ ...state, selectedId: item.id, facilities: [...state.facilities, item] }); setSetup(false); setTab("overview"); toast.success("تم حفظ المنشأة؛ حدد الأقسام العاملة وأعداد الموارد");
        }}>
          <label className="text-xs">اسم المنشأة<input aria-label="اسم المنشأة" required maxLength={120} className={`${field} mt-1`} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="text-xs">المحافظة<select aria-label="محافظة المنشأة" className={`${field} mt-1`} value={province} onChange={e => setProvince(e.target.value)}>{PROV.map(p => <option key={p}>{p}</option>)}</select></label>
          <label className="text-xs">دائرة الصحة / الجهة المشرفة<input aria-label="دائرة الصحة" required maxLength={120} className={`${field} mt-1`} value={directorate} onChange={e => setDirectorate(e.target.value)} /></label>
          <label className="text-xs">التخصص<select aria-label="تخصص المنشأة" className={`${field} mt-1`} value={specialty} onChange={e => setSpecialty(e.target.value)}><option>عام</option><option>تخصصي</option><option>رعاية صحية أولية</option></select></label>
          <div className="flex gap-2 sm:col-span-2"><Button type="submit"><Save />حفظ المنشأة</Button>{facility && <Button type="button" variant="ghost" onClick={() => setSetup(false)}>إلغاء</Button>}</div>
        </form>}
        <p className="text-xs text-muted-foreground">مرجع التصنيف: <a className="text-primary underline" href="https://www.cosit.gov.iq/ar/env-ind" target="_blank" rel="noreferrer">المؤشرات الصحية العراقية ٢٠٢٤</a> — الأقسام قابلة للتهيئة حسب الخدمات الفعلية للمنشأة.</p>
      </section> : facility && <>
        {tab === "hospitals" && <section>
          <p className="mb-4 text-xs leading-6 text-muted-foreground">أسرّة المستشفيات الحكومية من بيانات دائرة صحة بابل ٢٠٢٠ كما في الملف، والإشغال تقديري بنسبة ٥٦٫١٪. أسرّة المستشفيات الأهلية والمراجعون اليوميون وتوزيعهم على الأقسام أرقام افتراضية للتجربة.</p>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={Hospital} label="مستشفيات" value={hospitals.length.toLocaleString("ar-IQ")} />
            <Stat icon={BedDouble} label="الأسرّة المشغولة / الكلية" value={`${sum(hospitals, "occupied").toLocaleString("ar-IQ")} / ${sum(hospitals, "beds").toLocaleString("ar-IQ")}`} />
            <Stat icon={Activity} label="مراجعون يوميًا (افتراضي)" value={sum(hospitals, "dailyCases").toLocaleString("ar-IQ")} />
            <Stat icon={Building2} label="كل المنشآت" value={state.facilities.length.toLocaleString("ar-IQ")} />
          </div>
          <div className="overflow-x-auto rounded-lg border border-border bg-surface"><table className="w-full min-w-[720px] text-right text-xs"><thead className="bg-muted"><tr>{["المستشفى", "الموقع", "النوع", "الأسرّة", "المشغول", "الإشغال", "المراجعون يوميًا", ""].map(h => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead><tbody>{hospitals.map(h => { const b = sum([h], "beds"), o = sum([h], "occupied"); return <tr key={h.id} className="border-t border-border"><td className="p-3 font-medium">{h.name}</td><td className="p-3">{h.location ?? h.province}</td><td className="p-3">{h.kind === "private-hospital" ? "أهلي" : "حكومي"} · {h.specialty}</td><td className="p-3">{b}{h.bedReference === "assumed" ? " (افتراضي)" : ""}</td><td className="p-3">{o}</td><td className="p-3">{b ? `${Math.round(o / b * 100)}٪` : "—"}</td><td className="p-3">{sum([h], "dailyCases").toLocaleString("ar-IQ")}</td><td className="p-3"><Button size="sm" variant="outline" onClick={() => { save({ ...state, selectedId: h.id }); setTab("overview"); }}>إدارة</Button></td></tr>; })}</tbody></table></div>
        </section>}
        {tab === "overview" && <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Stat icon={Layers} label="أقسام عاملة" value={String(facility.departments.filter(d => d.status === "active").length)} tone="success" />
            <Stat icon={Users} label="الملاك المسجل" value={String(facility.departments.reduce((n, d) => n + d.staff, 0))} />
            <Stat icon={BedDouble} label="الأسرّة المشغولة / الكلية" value={`${occupied} / ${beds}`} />
            <Stat icon={Activity} label="الحالات اليومية" value={daily.toLocaleString("ar-IQ")} />
            <Stat icon={ClipboardList} label="وثائق بانتظار الاعتماد" value={String(documents.filter(d => d.status === "pending").length)} tone="warn" />
          </div>
          <div className="mb-5 border-b border-border pb-4 text-sm leading-7"><h2 className="text-lg font-semibold">{facility.name}</h2><p>{FACILITY_KINDS.find(k => k.id === facility.kind)?.label} · {facility.specialty} · {facility.province}</p><p className="text-muted-foreground">{facility.directorate}</p></div>
          <h2 className="mb-3 text-sm font-semibold">حالة الأقسام</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{facility.departments.map(d => <div key={d.id} className="rounded-lg border border-border bg-surface p-4"><h3 className="font-semibold">{d.name}</h3><p className={`mt-2 text-xs ${d.status === "active" ? "text-success" : d.status === "limited" ? "text-warning" : "text-muted-foreground"}`}>{statusLabels[d.status]}</p><p className="mt-2 text-xs text-muted-foreground">{d.staff} موظف{d.beds > 0 ? ` · ${d.occupied} / ${d.beds} سرير` : ""}{d.dailyCases ? ` · ${d.dailyCases.toLocaleString("ar-IQ")} حالة يوميًا` : ""}</p></div>)}</div>
          <div className="mt-5 flex flex-wrap gap-2"><Button onClick={() => setTab("departments")}><Layers />إدارة الأقسام</Button><Button variant="outline" onClick={() => setTab("documents")}><FileText />وثيقة جديدة</Button></div>
        </>}
        {tab === "departments" && <section>
          <h2 className="mb-4 text-lg font-semibold">الأقسام والوحدات — {facility.name}</h2>
          <div className="grid gap-4 lg:grid-cols-2">{facility.departments.map(d => <section key={d.id} className="rounded-lg border border-border bg-surface p-4">
            <h3 className="mb-3 font-semibold">{d.name}</h3>
            <label className="text-xs">الحالة<select aria-label={`حالة ${d.name}`} className={`${field} my-2`} value={d.status} onChange={e => { const status = e.target.value; if (status === "active" || status === "limited" || status === "closed") updateDepartment(d.id, { status }); }}>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{([{ key: "staff", label: "الملاك" }, { key: "beds", label: "الأسرّة" }, { key: "occupied", label: "المشغول" }, { key: "dailyCases", label: "حالات يومية" }] as const).map(({ key, label }) => <label key={key} className="text-xs">{label}<input aria-label={`${label} ${d.name}`} type="number" min={0} step={1} className={`${field} mt-1`} value={d[key] ?? 0} onChange={e => updateDepartment(d.id, { [key]: Number(e.target.value) })} /></label>)}</div>
          </section>)}</div>
          <form className="mt-5 flex max-w-xl gap-2" onSubmit={e => { e.preventDefault(); if (!departmentName.trim()) return; if (facility.departments.some(d => d.name === departmentName.trim())) { toast.error("القسم موجود بالفعل"); return; } save({ ...state, facilities: state.facilities.map(f => f.id === facility.id ? { ...f, departments: [...f.departments, { id: crypto.randomUUID(), name: departmentName.trim(), status: "closed", staff: 0, beds: 0, occupied: 0 }] } : f) }); setDepartmentName(""); }}>
            <input aria-label="اسم القسم الجديد" className={field} required maxLength={80} placeholder="اسم القسم أو الوحدة" value={departmentName} onChange={e => setDepartmentName(e.target.value)} /><Button type="submit"><Plus />إضافة</Button>
          </form>
        </section>}
        {tab === "documents" && <section className="space-y-6">
          <h2 className="text-lg font-semibold">التقارير والإجازات والبطاقات الصحية</h2>
          <form className="grid gap-4 border-b border-border pb-5 sm:grid-cols-2" onSubmit={e => {
            e.preventDefault(); const value = { kind: docKind, patient, healthId, body, days, clinician };
            if (!validDocument(value)) { toast.error("أكمل بيانات المراجع والطبيب والمحتوى ومدة الإجازة"); return; }
            const doc: FacilityDocument = { ...value, id: `DRAFT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, facilityId: facility.id, date, status: "draft" };
            save({ ...state, documents: [doc, ...state.documents] }); setSelectedDoc(doc.id); setPatient(""); setHealthId(""); setBody(""); setClinician(""); toast.success("تم حفظ المسودة؛ لم تصدر وثيقة رسمية");
          }}>
            <label className="text-xs">نوع الوثيقة<select aria-label="نوع الوثيقة" className={`${field} mt-1`} value={docKind} onChange={e => { const k = DOCUMENT_KINDS.find(k => k === e.target.value); if (k) setDocKind(k); }}>{DOCUMENT_KINDS.map(k => <option key={k}>{k}</option>)}</select></label>
            <label className="text-xs">التاريخ / بدء الإجازة<input aria-label="تاريخ الوثيقة" required type="date" className={`${field} mt-1`} value={date} onChange={e => setDate(e.target.value)} /></label>
            <label className="text-xs">اسم المراجع<input aria-label="اسم المراجع" required maxLength={100} className={`${field} mt-1`} value={patient} onChange={e => setPatient(e.target.value)} /></label>
            <label className="text-xs">الرقم الصحي<input aria-label="الرقم الصحي للمراجع" required maxLength={40} className={`${field} mt-1`} value={healthId} onChange={e => setHealthId(e.target.value)} /></label>
            {docKind !== "بطاقة صحية" && <label className="text-xs">الطبيب المعالج<input aria-label="الطبيب المعالج" required maxLength={100} className={`${field} mt-1`} value={clinician} onChange={e => setClinician(e.target.value)} /></label>}
            {docKind === "إجازة صحية" && <label className="text-xs">مدة الإجازة بالأيام<input aria-label="مدة الإجازة" type="number" min={1} step={1} required className={`${field} mt-1`} value={days} onChange={e => setDays(Number(e.target.value))} /></label>}
            <label className="text-xs sm:col-span-2">{docKind === "بطاقة صحية" ? "ملاحظات إدارية" : "محتوى الطبيب / سبب طلب الإجازة"}<textarea aria-label="محتوى الوثيقة" required={docKind !== "بطاقة صحية"} maxLength={4000} rows={4} className={`${field} mt-1`} value={body} onChange={e => setBody(e.target.value)} /></label>
            <div><Button type="submit"><Save />حفظ ومعاينة المسودة</Button></div>
          </form>
          <div><h3 className="mb-3 text-sm font-semibold">سجل وثائق المنشأة ({documents.length})</h3>{!documents.length && <p className="text-xs text-muted-foreground">لا توجد وثائق محفوظة لهذه المنشأة.</p>}
            {documents.map(d => <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 text-xs"><div><p className="font-semibold">{d.kind} — {d.patient}</p><p className="mt-1 text-muted-foreground">{d.id} · {d.date} · {d.status === "draft" ? "مسودة" : "بانتظار التوقيع والختم"}</p></div><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => setSelectedDoc(d.id)}>معاينة</Button>{d.status === "draft" && <Button size="sm" variant="secondary" onClick={() => { save({ ...state, documents: state.documents.map(doc => doc.id === d.id ? { ...doc, status: "pending" } : doc) }); toast.success("وضعت المسودة بانتظار الاعتماد؛ لم تُوقّع أو تُرسل خارج هذا الجهاز"); }}>بانتظار الاعتماد</Button>}</div></div>)}
          </div>
          {document && <FacilityDocumentPreview facility={facility} document={document} />}
        </section>}
      </>}
    </>}
  </RoleShell>;
}
