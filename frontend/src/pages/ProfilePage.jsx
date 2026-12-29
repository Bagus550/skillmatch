import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload, FileText, Plus, Trash2, CheckCircle2,
  Info, Shield, X, Loader2,
} from "lucide-react";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import { getJobRecommendations } from "../utils/api";
import { setProfile } from "../store/profileStore";

const SKILL_SUGGESTIONS = [
  "JavaScript", "React", "Node.js", "Python", "MySQL", "PHP",
  "Git", "REST API", "Docker", "TypeScript", "SQL", "Laravel",
  "Vue.js", "FastAPI", "PostgreSQL", "Redis", "C++", "C#", ".NET",
];

const TRANSFERABLE_SUGGESTIONS = [
  "Communication", "Problem Solving", "Teamwork", "Leadership",
  "Adaptability", "Critical Thinking", "Time Management",
];

function PrivacyNotice() {
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
      <div className="flex items-start gap-3">
        <Shield size={16} className="mt-0.5 shrink-0 text-brand-600" />
        <div>
          <p className="text-sm font-semibold text-brand-800">Privacy Notice</p>
          <p className="mt-1 text-xs leading-relaxed text-brand-700">
            Your profile is used only to generate recommendations in this session.
            It is not permanently stored or shared with third parties.
          </p>
        </div>
      </div>
    </div>
  );
}

function SkillInput({ skills, setSkills, suggestions, label, variant }) {
  const [input, setInput] = useState("");
  const add = (v) => {
    const val = v.trim();
    if (val && !skills.includes(val)) setSkills([...skills, val]);
    setInput("");
  };
  const remove = (s) => setSkills(skills.filter((x) => x !== s));
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(input); } }}
          placeholder="Ketik skill lalu Enter"
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <Button variant="secondary" size="sm" type="button" onClick={() => add(input)} disabled={!input.trim()}>
          <Plus size={14} />
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {suggestions.filter((s) => !skills.includes(s)).slice(0, 8).map((s) => (
          <button key={s} type="button" onClick={() => add(s)}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition">
            + {s}
          </button>
        ))}
      </div>
      {skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <span key={s}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                variant === "domain" ? "bg-brand-50 text-brand-700" : "bg-emerald-50 text-emerald-700"
              }`}>
              {s}
              <button type="button" onClick={() => remove(s)} aria-label={`Remove ${s}`}><X size={11} /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ExperienceEntry({ entry, onChange, onRemove }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Work Entry</p>
        <button type="button" onClick={onRemove} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { key: "title",    label: "Job Title",  ph: "Backend Developer" },
          { key: "company",  label: "Company",    ph: "Company name" },
          { key: "duration", label: "Duration",   ph: "2022 – 2024", span: true },
        ].map(({ key, label, ph, span }) => (
          <div key={key} className={span ? "sm:col-span-2" : ""}>
            <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
            <input type="text" value={entry[key]} onChange={(e) => onChange({ ...entry, [key]: e.target.value })}
              placeholder={ph}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Manual Input tab ── */
function ManualInputTab() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ location: "", currentRole: "", summary: "", education: "" });
  const [domainSkills, setDomainSkills] = useState([]);
  const [transferableSkills, setTransferableSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentRole && domainSkills.length === 0) return;

    const expText = experiences.map((x) => `${x.title} at ${x.company} ${x.duration}`).join(". ");
    const payload = {
      skills: [...domainSkills, ...transferableSkills],
      position: form.currentRole,
      experience: expText,
      location: form.location,
      education: form.education,
      top_k: 20,
    };

    setLoading(true);
    setError(null);
    try {
      const results = await getJobRecommendations(payload);
      setProfile({
        hasProfile: true,
        skills: [
          ...domainSkills.map((s) => ({ skill_name: s, category: "domain" })),
          ...transferableSkills.map((s) => ({ skill_name: s, category: "transferable" })),
        ],
        position: form.currentRole,
        experience: expText,
        location: form.location,
        education: form.education,
        jobResults: results,
        loading: false,
        error: null,
      });
      navigate("/jobs");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PrivacyNotice />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <strong>Gagal terhubung ke backend:</strong> {error}
          <p className="mt-1 text-red-600">Pastikan server backend berjalan, atau cek konfigurasi VITE_API_URL.</p>
        </div>
      )}

      {/* Basic info */}
      <Card>
        <h3 className="mb-4 text-sm font-bold text-slate-800">Informasi Dasar</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { key: "currentRole", label: "Posisi Saat Ini / Target *", ph: "misal: Backend Developer", required: true },
            { key: "location",    label: "Lokasi",                      ph: "Kota, Provinsi" },
            { key: "education",   label: "Pendidikan Tertinggi",        ph: "misal: S1 Teknik Informatika" },
          ].map(({ key, label, ph, required }) => (
            <div key={key}>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
              <input type="text" value={form[key]} onChange={field(key)} placeholder={ph} required={required}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100" />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Ringkasan Profil</label>
            <textarea value={form.summary} onChange={field("summary")} rows={3}
              placeholder="Deskripsi singkat latar belakang dan tujuan karir Anda..."
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100" />
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card>
        <h3 className="mb-4 text-sm font-bold text-slate-800">Skills</h3>
        <div className="space-y-5">
          <SkillInput label="Domain Skills (teknis)" skills={domainSkills} setSkills={setDomainSkills}
            suggestions={SKILL_SUGGESTIONS} variant="domain" />
          <div className="border-t border-slate-100 pt-4">
            <SkillInput label="Transferable Skills (soft skills)" skills={transferableSkills}
              setSkills={setTransferableSkills} suggestions={TRANSFERABLE_SUGGESTIONS} variant="transferable" />
          </div>
        </div>
      </Card>

      {/* Experience */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Pengalaman Kerja</h3>
          <Button variant="secondary" size="sm" type="button"
            onClick={() => setExperiences((p) => [...p, { id: Date.now(), title: "", company: "", duration: "" }])}>
            <Plus size={14} /> Tambah
          </Button>
        </div>
        {experiences.length === 0
          ? <p className="text-sm text-slate-400">Belum ada entri. Klik "Tambah" untuk mulai.</p>
          : <div className="space-y-3">{experiences.map((exp) => (
              <ExperienceEntry key={exp.id} entry={exp}
                onChange={(data) => setExperiences((p) => p.map((e) => (e.id === exp.id ? data : e)))}
                onRemove={() => setExperiences((p) => p.filter((e) => e.id !== exp.id))} />
            ))}</div>
        }
      </Card>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <Info size={13} className="mt-0.5 shrink-0" />
          Data profil hanya disimpan dalam sesi ini dan tidak disimpan permanen.
        </div>
        <Button type="submit" disabled={loading || (!form.currentRole && domainSkills.length === 0)}>
          {loading ? (
            <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Memproses…</span>
          ) : "Dapatkan Rekomendasi"}
        </Button>
      </div>
    </form>
  );
}

/* ── CV Upload tab ── */
function CvUploadTab() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0] ?? e.target.files?.[0];
    if (f && f.type === "application/pdf") { setFile(f); setStatus("ready"); }
  };
  return (
    <div className="space-y-5">
      <PrivacyNotice />
      <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-700">
        Upload CV otomatis (parsing teks PDF) belum diimplementasikan. Gunakan input manual untuk saat ini.
      </div>
      {status !== "done" ? (
        <>
          <label onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-8 py-14 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400"><Upload size={28} /></div>
            <div>
              <p className="font-semibold text-slate-700">Drop CV di sini atau klik untuk browse</p>
              <p className="mt-1 text-xs text-slate-400">Format PDF · Maks 5 MB</p>
            </div>
            <input type="file" accept="application/pdf" className="sr-only" onChange={handleDrop} />
          </label>
          {file && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <FileText size={20} className="shrink-0 text-brand-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB · PDF</p>
              </div>
              <Button onClick={() => setStatus("done")}>Konfirmasi Upload</Button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-600" />
          <p className="mt-3 font-semibold text-emerald-800">File diterima</p>
          <p className="mt-1 text-sm text-emerald-700">Gunakan tab Manual Input untuk melengkapi profil dan mendapat rekomendasi.</p>
          <Button className="mt-4" variant="secondary" onClick={() => { setFile(null); setStatus("idle"); }}>Upload lain</Button>
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const [tab, setTab] = useState("manual");
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-5 md:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Profil Saya</h2>
        <p className="mt-1 text-sm text-slate-500">
          Isi profil Anda agar sistem dapat mencocokkan dengan lowongan yang relevan.
        </p>
      </div>
      <div className="flex gap-1 w-fit rounded-xl border border-slate-200 bg-white p-1">
        {[{ key: "manual", label: "Input Manual" }, { key: "cv", label: "Upload CV (PDF)" }].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.key ? "bg-brand-500 text-white" : "text-slate-500 hover:bg-slate-50"
            }`}>{t.label}</button>
        ))}
      </div>
      {tab === "cv" ? <CvUploadTab /> : <ManualInputTab />}
    </div>
  );
}
