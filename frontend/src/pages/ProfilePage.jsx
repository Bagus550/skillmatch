import { useState } from "react";
import {
  Upload,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Info,
  Shield,
  ChevronDown,
  X,
} from "lucide-react";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";

const SKILL_SUGGESTIONS = [
  "JavaScript", "React", "Node.js", "Python", "MySQL", "PHP",
  "Git", "REST API", "Docker", "TypeScript", "SQL", "Laravel",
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
            Your profile information is used only for generating job recommendations in this session.
            It is not permanently stored or shared with third parties. Uploaded files are processed temporarily and are not exposed through public URLs.
          </p>
        </div>
      </div>
    </div>
  );
}

function SkillInput({ skills, setSkills, suggestions, label, variant }) {
  const [input, setInput] = useState("");

  const add = (value) => {
    const v = value.trim();
    if (v && !skills.includes(v)) {
      setSkills([...skills, v]);
    }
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
          placeholder="Type a skill and press Enter"
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <Button variant="secondary" size="sm" onClick={() => add(input)} disabled={!input.trim()}>
          <Plus size={14} />
        </Button>
      </div>
      {/* Suggestions */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {suggestions
          .filter((s) => !skills.includes(s))
          .slice(0, 8)
          .map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition"
            >
              + {s}
            </button>
          ))}
      </div>
      {/* Added skills */}
      {skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <span
              key={s}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                variant === "domain" ? "bg-brand-50 text-brand-700" : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {s}
              <button onClick={() => remove(s)} aria-label={`Remove ${s}`}>
                <X size={11} />
              </button>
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
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience Entry</p>
        <button onClick={onRemove} className="text-slate-400 hover:text-red-500" aria-label="Remove entry">
          <Trash2 size={14} />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Job Title</label>
          <input
            type="text"
            value={entry.title}
            onChange={(e) => onChange({ ...entry, title: e.target.value })}
            placeholder="e.g. Backend Developer"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Company</label>
          <input
            type="text"
            value={entry.company}
            onChange={(e) => onChange({ ...entry, company: e.target.value })}
            placeholder="Company name"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-600">Duration</label>
          <input
            type="text"
            value={entry.duration}
            onChange={(e) => onChange({ ...entry, duration: e.target.value })}
            placeholder="e.g. Jan 2022 – Present"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>
    </div>
  );
}

/* ── CV Upload tab ── */
function CvUploadTab() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | ready | processing | done

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0] ?? e.target.files?.[0];
    if (f && f.type === "application/pdf") {
      setFile(f);
      setStatus("ready");
    }
  };

  const handleProcess = () => {
    setStatus("processing");
    setTimeout(() => setStatus("done"), 1800);
  };

  return (
    <div className="space-y-5">
      <PrivacyNotice />

      {status !== "done" ? (
        <>
          <label
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-8 py-14 text-center transition hover:border-brand-400 hover:bg-brand-50"
          >
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <Upload size={28} />
            </div>
            <div>
              <p className="font-semibold text-slate-700">Drop your CV here or click to browse</p>
              <p className="mt-1 text-xs text-slate-400">PDF format · Max 5 MB</p>
            </div>
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={handleDrop}
            />
          </label>

          {file && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <FileText size={20} className="shrink-0 text-brand-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB · PDF</p>
              </div>
              <Button
                onClick={handleProcess}
                disabled={status === "processing"}
              >
                {status === "processing" ? "Processing…" : "Process CV"}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-600" />
          <p className="mt-3 font-semibold text-emerald-800">CV processed successfully</p>
          <p className="mt-1 text-sm text-emerald-700">
            Skills have been extracted. Review them in Skill Analysis or view your recommendations.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="secondary" onClick={() => { setFile(null); setStatus("idle"); }}>
              Upload another
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Manual Input tab ── */
function ManualInputTab() {
  const [form, setForm] = useState({
    name: "",
    location: "",
    currentRole: "",
    summary: "",
    education: "",
    targetIndustry: "",
  });
  const [domainSkills, setDomainSkills] = useState([]);
  const [transferableSkills, setTransferableSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const addExperience = () =>
    setExperiences((prev) => [...prev, { id: Date.now(), title: "", company: "", duration: "" }]);

  const updateExperience = (id, data) =>
    setExperiences((prev) => prev.map((e) => (e.id === id ? data : e)));

  const removeExperience = (id) =>
    setExperiences((prev) => prev.filter((e) => e.id !== id));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.currentRole && domainSkills.length === 0) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 size={32} className="mx-auto text-emerald-600" />
        <p className="mt-3 font-semibold text-emerald-800">Profile saved for this session</p>
        <p className="mt-1 text-sm text-emerald-700">
          Your information will not be permanently stored. Recommendations are ready to view.
        </p>
        <Button className="mt-4" variant="secondary" onClick={() => setSubmitted(false)}>
          Edit profile
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PrivacyNotice />

      {/* Basic info */}
      <Card>
        <h3 className="mb-4 text-sm font-bold text-slate-800">Basic Information</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { key: "name",        label: "Full Name",       placeholder: "Your name (optional)" },
            { key: "location",    label: "Location",         placeholder: "City, Province" },
            { key: "currentRole", label: "Current / Last Role", placeholder: "e.g. Web Developer", required: true },
            { key: "education",   label: "Highest Education", placeholder: "e.g. S1 Teknik Informatika" },
          ].map(({ key, label, placeholder, required }) => (
            <div key={key}>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={form[key]}
                onChange={field(key)}
                placeholder={placeholder}
                required={required}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Professional Summary</label>
            <textarea
              value={form.summary}
              onChange={field("summary")}
              rows={3}
              placeholder="Brief description of your background and what you're looking for..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 resize-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Target Industry (optional)</label>
            <select
              value={form.targetIndustry}
              onChange={field("targetIndustry")}
              className="w-full appearance-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              <option value="">Any industry</option>
              {["IT", "Finance", "Marketing", "HR/Admin", "Operational"].map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card>
        <h3 className="mb-4 text-sm font-bold text-slate-800">Skills</h3>
        <div className="space-y-5">
          <SkillInput
            label="Domain Skills (technical)"
            skills={domainSkills}
            setSkills={setDomainSkills}
            suggestions={SKILL_SUGGESTIONS}
            variant="domain"
          />
          <div className="border-t border-slate-100 pt-4">
            <SkillInput
              label="Transferable Skills (soft skills)"
              skills={transferableSkills}
              setSkills={setTransferableSkills}
              suggestions={TRANSFERABLE_SUGGESTIONS}
              variant="transferable"
            />
          </div>
        </div>
      </Card>

      {/* Experience */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Work Experience</h3>
          <Button variant="secondary" size="sm" type="button" onClick={addExperience}>
            <Plus size={14} /> Add Entry
          </Button>
        </div>
        {experiences.length === 0 ? (
          <p className="text-sm text-slate-400">No experience entries yet. Click "Add Entry" to begin.</p>
        ) : (
          <div className="space-y-3">
            {experiences.map((exp) => (
              <ExperienceEntry
                key={exp.id}
                entry={exp}
                onChange={(data) => updateExperience(exp.id, data)}
                onRemove={() => removeExperience(exp.id)}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <Info size={13} className="mt-0.5 shrink-0" />
          Profile data is session-only and not permanently stored.
        </div>
        <Button type="submit" disabled={!form.currentRole && domainSkills.length === 0}>
          Save &amp; Get Recommendations
        </Button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const [tab, setTab] = useState("manual");

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-5 md:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Provide your background so the system can match you with relevant job opportunities.
        </p>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 w-fit">
        {[
          { key: "manual", label: "Manual Input" },
          { key: "cv",     label: "Upload CV (PDF)" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-brand-500 text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "cv" ? <CvUploadTab /> : <ManualInputTab />}
    </div>
  );
}
