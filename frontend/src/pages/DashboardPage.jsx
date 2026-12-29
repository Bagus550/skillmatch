import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  Brain,
  GraduationCap,
  Sparkles,
  MapPin,
  Clock3,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import { mockJobs } from "../data/mockJobs";
import { domainSkills, transferableSkills, mockCandidateProfile } from "../data/mockSkills";

function StatCard({ icon: Icon, label, value, description, iconClass = "text-brand-700 bg-brand-50" }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-2.5 ${iconClass}`}>
          <Icon size={19} />
        </div>
        <TrendingUp size={15} className="text-slate-300" />
      </div>
      <p className="mt-5 text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1.5 text-[11px] text-slate-400">{description}</p>
    </Card>
  );
}

function JobCardCompact({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-200 hover:shadow-sm"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <BriefcaseBusiness size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-slate-900">{job.title}</p>
        <p className="mt-0.5 truncate text-xs text-slate-500">{job.company}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {job.matchedSkills.slice(0, 3).map((s) => (
            <Badge key={s} variant="domain">{s}</Badge>
          ))}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <span className="block text-lg font-bold text-emerald-600">{job.matchScore}%</span>
        <span className="text-[9px] font-semibold uppercase text-emerald-500">Match</span>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const topJobs = [...mockJobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white md:p-8">
        <div className="relative z-10 max-w-xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
            <Sparkles size={13} />
            Intelligent Career Matching
          </div>
          <h2 className="text-2xl font-bold leading-snug md:text-3xl">
            Find the right job.
            <br />
            Grow your potential.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-blue-100/80">
            Discover career opportunities that match your competencies, understand your skill gaps, and identify what to learn next.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-900 transition hover:bg-blue-50"
            >
              Explore Recommendations
              <ArrowUpRight size={15} />
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Update Profile
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border-[32px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BriefcaseBusiness}
          label="Job Recommendations"
          value={mockJobs.length}
          description="Potential matching opportunities"
        />
        <StatCard
          icon={Code2}
          label="Identified Skills"
          value={domainSkills.length + transferableSkills.length}
          description="Domain and transferable skills"
          iconClass="text-purple-700 bg-purple-50"
        />
        <StatCard
          icon={GraduationCap}
          label="Profile Completion"
          value={`${mockCandidateProfile.profileCompletion}%`}
          description="Your profile completeness"
          iconClass="text-emerald-700 bg-emerald-50"
        />
        <StatCard
          icon={Brain}
          label="Domain Skills"
          value={domainSkills.length}
          description="Technical competencies identified"
          iconClass="text-amber-700 bg-amber-50"
        />
      </section>

      {/* Main content */}
      <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {/* Job list */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Top Recommendations</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Sorted by compatibility score
              </p>
            </div>
            <Link
              to="/jobs"
              className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              View all <ChevronRight size={13} />
            </Link>
          </div>
          <div className="space-y-3">
            {topJobs.map((job) => (
              <JobCardCompact key={job.id} job={job} />
            ))}
          </div>
        </div>

        {/* Skills sidebar */}
        <div className="space-y-4">
          {/* Domain skills */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800">Domain Skills</p>
              <Code2 size={16} className="text-brand-600" />
            </div>
            <div className="flex flex-wrap gap-2">
              {domainSkills.map((s) => (
                <Badge key={s.name} variant="domain">{s.name}</Badge>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
              Identified from your submitted profile.
            </p>
          </Card>

          {/* Transferable skills */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-800">Transferable Skills</p>
              <Brain size={16} className="text-emerald-600" />
            </div>
            <div className="flex flex-wrap gap-2">
              {transferableSkills.map((s) => (
                <Badge key={s.name} variant="transferable">{s.name}</Badge>
              ))}
            </div>
          </Card>

          {/* Skill dev nudge */}
          <div className="rounded-2xl bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-amber-800">
              <Sparkles size={16} />
              <p className="text-sm font-bold">Skill Development</p>
            </div>
            <p className="mt-2 text-xs leading-5 text-amber-800/80">
              Understand your skill gaps and discover what to learn next to improve your match quality.
            </p>
            <Link
              to="/skills"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
            >
              Explore Skill Analysis <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2025 SkillMatch. Cross-Industry Job Recommendation System.
      </footer>
    </div>
  );
}
