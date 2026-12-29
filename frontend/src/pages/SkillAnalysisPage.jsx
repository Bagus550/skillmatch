import { useState } from "react";
import {
  Code2,
  Brain,
  Info,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  BarChart3,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import {
  domainSkills,
  transferableSkills,
  confidenceNote,
  industryDistribution,
  skillCategories,
} from "../data/mockSkills";
import { mockJobs } from "../data/mockJobs";

const CONFIDENCE_STYLE = {
  High:      "bg-emerald-100 text-emerald-700",
  Moderate:  "bg-brand-50 text-brand-700",
  Mentioned: "bg-slate-100 text-slate-600",
};

/* Aggregate matched/missing skills across all mock jobs */
function deriveGapSummary() {
  const matchedSet = new Set();
  const missingSet = new Set();
  mockJobs.forEach((j) => {
    j.matchedSkills.forEach((s) => matchedSet.add(s));
    j.missingSkills.forEach((s) => missingSet.add(s));
  });
  // Count how many jobs need each missing skill
  const missingCounts = {};
  mockJobs.forEach((j) => {
    j.missingSkills.forEach((s) => {
      missingCounts[s] = (missingCounts[s] ?? 0) + 1;
    });
  });
  const prioritized = Object.entries(missingCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([skill, count]) => ({ skill, count }));
  return { matchedSet, missingSet, prioritized };
}

export default function SkillAnalysisPage() {
  const { matchedSet, missingSet, prioritized } = deriveGapSummary();
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { key: "overview",  label: "Overview" },
    { key: "domain",    label: "Domain Skills" },
    { key: "gaps",      label: "Skill Gaps" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Skill Analysis</h2>
        <p className="mt-1 text-sm text-slate-500">
          A breakdown of your identified competencies and their alignment with available job opportunities.
        </p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
        <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
        <p className="text-xs leading-relaxed text-brand-800">{confidenceNote}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === t.key
                ? "bg-brand-500 text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Radar */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <BarChart3 size={16} className="text-brand-600" />
              <h3 className="text-sm font-bold text-slate-800">Competency Coverage</h3>
            </div>
            <p className="mb-4 text-xs text-slate-400">
              Relative coverage across skill categories based on profile analysis.
              Scores are illustrative, not quantitatively validated.
            </p>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={skillCategories}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
                <Radar
                  dataKey="score"
                  stroke="#3867D6"
                  fill="#3867D6"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </Card>

          {/* Industry distribution */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <BarChart3 size={16} className="text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Recommendation Distribution</h3>
            </div>
            <p className="mb-4 text-xs text-slate-400">
              How your matched jobs are distributed across industry clusters.
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={industryDistribution} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="industry" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #e2e8f0" }}
                />
                <Bar dataKey="count" fill="#3867D6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-2">
            <Card>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <p className="text-sm font-bold text-slate-800">Skills Found in Jobs</p>
              </div>
              <p className="mt-3 text-3xl font-black text-emerald-600">{matchedSet.size}</p>
              <p className="text-xs text-slate-400">unique skills matched across recommendations</p>
            </Card>
            <Card>
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-600" />
                <p className="text-sm font-bold text-slate-800">Skills Not Identified</p>
              </div>
              <p className="mt-3 text-3xl font-black text-amber-600">{missingSet.size}</p>
              <p className="text-xs text-slate-400">skills required by jobs but not found in your profile</p>
            </Card>
          </div>
        </div>
      )}

      {/* ── DOMAIN SKILLS ── */}
      {activeTab === "domain" && (
        <div className="grid gap-5 md:grid-cols-2">
          {/* Domain skills */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Code2 size={16} className="text-brand-600" />
              <h3 className="text-sm font-bold text-slate-800">Domain Skills</h3>
            </div>
            <div className="space-y-2">
              {domainSkills.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5"
                >
                  <span className="text-sm font-medium text-slate-700">{s.name}</span>
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[10px] font-semibold ${CONFIDENCE_STYLE[s.confidence]}`}
                  >
                    {s.confidence}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-slate-400">{confidenceNote}</p>
          </Card>

          {/* Transferable skills */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Brain size={16} className="text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Transferable Skills</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {transferableSkills.map((s) => (
                <Badge key={s.name} variant="transferable">{s.name}</Badge>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">
                Why do transferable skills matter?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                The proposed two-sided matching model weights domain and transferable skills separately to avoid cross-industry bias. A candidate with strong Communication and Problem Solving skills may match across multiple industry clusters.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* ── GAPS ── */}
      {activeTab === "gaps" && (
        <div className="grid gap-5 md:grid-cols-2">
          {/* Priority gaps */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-amber-600" />
              <h3 className="text-sm font-bold text-slate-800">Top Upskilling Priorities</h3>
            </div>
            <p className="mb-4 text-xs text-slate-400">
              Skills most frequently required by recommended jobs that were not found in your profile.
              Ranked by frequency across all recommendations.
            </p>
            <div className="space-y-3">
              {prioritized.map((item, idx) => (
                <div
                  key={item.skill}
                  className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-[10px] font-black text-amber-800">
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-amber-800">{item.skill}</span>
                  <span className="text-xs text-amber-600">{item.count} job{item.count > 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Matched vs missing overview */}
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Matched Skills</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...matchedSet].map((s) => (
                <Badge key={s} variant="matched">{s}</Badge>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2">
              <AlertCircle size={16} className="text-amber-600" />
              <h3 className="text-sm font-bold text-slate-800">Not Identified in Profile</h3>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...missingSet].map((s) => (
                <Badge key={s} variant="missing">{s}</Badge>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-slate-50 p-3">
              <Info size={12} className="mt-0.5 shrink-0 text-slate-400" />
              <p className="text-[10px] leading-relaxed text-slate-400">
                "Not identified" reflects absence in your submitted profile data, not an assessment of your actual abilities.
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
