import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, SlidersHorizontal, Bookmark,
  MapPin, Clock3, BriefcaseBusiness, ArrowUpRight, ChevronDown, X, Loader2,
} from "lucide-react";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import { mockJobs, industries, jobLevels, locationTypes } from "../data/mockJobs";
import { useProfile } from "../hooks/useProfile";

function MatchBar({ score }) {
  const color =
    score >= 80 ? "bg-emerald-500" :
    score >= 60 ? "bg-brand-500" :
    "bg-amber-500";
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="w-8 text-right text-xs font-semibold text-slate-600">{score}%</span>
    </div>
  );
}

function JobCard({ job, onToggleBookmark }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <BriefcaseBusiness size={20} />
          </div>
          <div className="min-w-0">
            <Link
              to={`/jobs/${job.id}`}
              className="block truncate font-bold text-slate-900 hover:text-brand-600"
            >
              {job.title}
            </Link>
            <p className="mt-0.5 truncate text-xs text-slate-500">{job.company}</p>
          </div>
        </div>

        <button
          onClick={() => onToggleBookmark(job.id)}
          aria-label={job.bookmarked ? "Remove bookmark" : "Bookmark job"}
          className={`shrink-0 rounded-lg p-1.5 transition ${
            job.bookmarked
              ? "text-brand-600 bg-brand-50"
              : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          }`}
        >
          <Bookmark size={16} fill={job.bookmarked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Compatibility score */}
      <div className="mt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Compatibility score</span>
          <span className={`text-sm font-bold ${
            job.matchScore >= 80 ? "text-emerald-600" :
            job.matchScore >= 60 ? "text-brand-600" : "text-amber-600"
          }`}>
            {job.matchScore}%
          </span>
        </div>
        <MatchBar score={job.matchScore} />
        <p className="mt-1 text-[10px] text-slate-400">
          Model-based compatibility — not a hiring probability.
        </p>
      </div>

      {/* Meta */}
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
        <span className="flex items-center gap-1"><Clock3 size={12} /> {job.type}</span>
        {job.level && (
          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">{job.level}</span>
        )}
        {job.locationType && (
          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">{job.locationType}</span>
        )}
      </div>

      {/* Matched skills */}
      {job.matchedSkills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.matchedSkills.slice(0, 4).map((s) => (
            <Badge key={s} variant="matched">{s}</Badge>
          ))}
          {job.matchedSkills.length > 4 && (
            <span className="text-[11px] text-slate-400">+{job.matchedSkills.length - 4} more</span>
          )}
        </div>
      )}

      <Link
        to={`/jobs/${job.id}`}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
      >
        View Details <ArrowUpRight size={13} />
      </Link>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
        aria-label={label}
      >
        {options.map((o) => (
          <option key={o} value={o}>{o === "All" ? `${label}: All` : o}</option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

export default function JobRecommendationsPage() {
  const { jobResults, hasProfile, loading } = useProfile();

  const [jobs, setJobs] = useState(() =>
    jobResults
      ? jobResults.map((r) => ({
          id: r.job_id, title: r.title, company: r.company_name ?? "—",
          location: r.location ?? "—", type: r.type_of_work ?? "—",
          level: null, locationType: null, industry: r.industry_cluster ?? "IT",
          matchScore: Math.round(r.score_total * 100),
          matchedSkills: r.matched_skills ?? [], missingSkills: r.missing_skills ?? [],
          postedDaysAgo: 0, bookmarked: false,
        }))
      : mockJobs
  );

  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All");
  const [level, setLevel] = useState("All");
  const [locType, setLocType] = useState("All");
  const [sortBy, setSortBy] = useState("match");

  const toggleBookmark = (id) =>
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, bookmarked: !j.bookmarked } : j)));

  const clearFilters = () => { setQuery(""); setIndustry("All"); setLevel("All"); setLocType("All"); };
  const hasActiveFilters = query || industry !== "All" || level !== "All" || locType !== "All";

  const filtered = jobs
    .filter((j) => {
      const q = query.toLowerCase();
      if (q && !j.title.toLowerCase().includes(q) && !j.company.toLowerCase().includes(q)) return false;
      if (industry !== "All" && j.industry !== industry) return false;
      if (level !== "All" && j.level !== level) return false;
      if (locType !== "All" && j.locationType !== locType) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "match") return b.matchScore - a.matchScore;
      if (sortBy === "newest") return a.postedDaysAgo - b.postedDaysAgo;
      return 0;
    });

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-8">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Job Recommendations</h2>
          <p className="mt-1 text-sm text-slate-500">
            {filtered.length} opportunity{filtered.length !== 1 ? "ies" : ""} matched to your profile
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <SlidersHorizontal size={14} />
          <span>Sort by:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 focus:outline-none">
            <option value="match">Match Score</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* Source banner */}
      {!hasProfile && (
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-800">
          Menampilkan data contoh. <Link to="/profile" className="font-semibold underline">Isi profil Anda</Link> untuk mendapatkan rekomendasi nyata dari backend.
        </div>
      )}
      {hasProfile && jobResults && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-800">
          Menampilkan {jobResults.length} hasil nyata dari backend berdasarkan profil Anda.
        </div>
      )}

      {/* Search + filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by job title or company..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect label="Industry" value={industry} options={industries} onChange={setIndustry} />
          <FilterSelect label="Level"    value={level}    options={jobLevels}  onChange={setLevel} />
          <FilterSelect label="Type"     value={locType}  options={locationTypes} onChange={setLocType} />
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              <X size={13} /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No jobs match your filters"
          description="Try adjusting your search or clearing filters."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} onToggleBookmark={toggleBookmark} />
          ))}
        </div>
      )}
    </div>
  );
}
