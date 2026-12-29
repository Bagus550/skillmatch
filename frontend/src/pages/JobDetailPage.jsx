import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Clock3,
  Building2,
  Briefcase,
  Banknote,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Layers,
  Info,
  Bookmark,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import Badge from "../components/common/Badge";
import Card from "../components/common/Card";
import { mockJobs } from "../data/mockJobs";

function ScoreRing({ score }) {
  const color =
    score >= 80 ? "text-emerald-600" :
    score >= 60 ? "text-brand-600" :
    "text-amber-600";
  const bg =
    score >= 80 ? "bg-emerald-50" :
    score >= 60 ? "bg-brand-50" :
    "bg-amber-50";
  return (
    <div className={`flex flex-col items-center justify-center rounded-2xl ${bg} p-6`}>
      <span className={`text-5xl font-black tracking-tight ${color}`}>{score}%</span>
      <span className="mt-1 text-xs font-semibold text-slate-500">Compatibility Score</span>
      <p className="mt-2 max-w-[180px] text-center text-[10px] leading-relaxed text-slate-400">
        Model-based estimate — not a hiring probability.
      </p>
    </div>
  );
}

function SkillGroup({ title, skills, variant, icon: Icon, emptyNote }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Icon size={15} className="text-slate-500" />
        <p className="text-sm font-semibold text-slate-700">{title}</p>
      </div>
      {skills.length === 0 ? (
        <p className="text-xs text-slate-400">{emptyNote}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s} variant={variant}>{s}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = mockJobs.find((j) => j.id === id);
  const [bookmarked, setBookmarked] = useState(job?.bookmarked ?? false);

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center">
        <p className="text-slate-500">Job not found.</p>
        <Link to="/jobs" className="mt-4 inline-block text-sm text-brand-600 hover:underline">
          ← Back to recommendations
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 md:p-8">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={16} /> Back to recommendations
      </button>

      {/* Title row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Briefcase size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{job.title}</h1>
            <p className="mt-0.5 text-sm text-slate-500">{job.company}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
              <span className="flex items-center gap-1"><Clock3 size={12} /> {job.type}</span>
              {job.locationType && <span className="flex items-center gap-1"><Layers size={12} /> {job.locationType}</span>}
              {job.level && <span className="flex items-center gap-1"><Building2 size={12} /> {job.level}</span>}
            </div>
            {job.salary && (
              <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                <Banknote size={13} /> {job.salary}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setBookmarked((v) => !v)}
            aria-label={bookmarked ? "Remove bookmark" : "Save job"}
            className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
              bookmarked
                ? "border-brand-200 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Bookmark size={15} fill={bookmarked ? "currentColor" : "none"} className="inline mr-1.5" />
            {bookmarked ? "Saved" : "Save"}
          </button>
          <button className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600">
            Apply <ExternalLink size={13} />
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Left column */}
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 text-sm font-bold text-slate-800">About this role</h2>
            <p className="text-sm leading-relaxed text-slate-600">{job.description}</p>
          </Card>

          {job.responsibilities?.length > 0 && (
            <Card>
              <h2 className="mb-3 text-sm font-bold text-slate-800">Responsibilities</h2>
              <ul className="space-y-2">
                {job.responsibilities.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {job.requirements?.length > 0 && (
            <Card>
              <h2 className="mb-3 text-sm font-bold text-slate-800">Requirements</h2>
              <ul className="space-y-2">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Score */}
          <ScoreRing score={job.matchScore} />

          {/* Matched skills */}
          <Card>
            <h2 className="mb-4 text-sm font-bold text-slate-800">Skill Match Overview</h2>
            <div className="space-y-4">
              <SkillGroup
                title="Matched Skills"
                skills={job.matchedSkills}
                variant="matched"
                icon={CheckCircle2}
                emptyNote="No matching skills identified."
              />
              <div className="border-t border-slate-100" />
              <SkillGroup
                title="Not Identified in Your Profile"
                skills={job.missingSkills}
                variant="missing"
                icon={AlertCircle}
                emptyNote="All required skills were identified."
              />
            </div>
            <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-slate-50 p-3">
              <Info size={13} className="mt-0.5 shrink-0 text-slate-400" />
              <p className="text-[10px] leading-relaxed text-slate-400">
                "Not identified" means the skill was not found in your submitted profile — not that you don't have it.
              </p>
            </div>
          </Card>

          {/* Upskilling */}
          {job.upskilling?.length > 0 && (
            <Card>
              <div className="mb-3 flex items-center gap-2">
                <BookOpen size={15} className="text-amber-600" />
                <h2 className="text-sm font-bold text-slate-800">Upskilling Priorities</h2>
              </div>
              <div className="space-y-3">
                {job.upskilling.map((item) => (
                  <div key={item.skill} className="rounded-xl bg-amber-50 p-3">
                    <p className="text-xs font-semibold text-amber-800">{item.skill}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-amber-700">{item.reason}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
