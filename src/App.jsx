import { useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  UserRound,
  ChartNoAxesCombined,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  MapPin,
  Clock3,
  Sparkles,
  Code2,
  Brain,
  Menu,
  X,
  GraduationCap,
  FileText,
  LogOut,
} from "lucide-react";

const jobs = [
  {
    id: 1,
    title: "Backend Developer",
    company: "PT Teknologi Indonesia",
    location: "Jakarta",
    type: "Full-time",
    match: 92,
    skills: ["Node.js", "MySQL", "REST API"],
    color: "blue",
  },
  {
    id: 2,
    title: "Software Engineer",
    company: "Digital Solutions",
    location: "Bandung",
    type: "Hybrid",
    match: 86,
    skills: ["JavaScript", "Git", "Problem Solving"],
    color: "purple",
  },
  {
    id: 3,
    title: "Web Developer",
    company: "Nusantara Digital",
    location: "Semarang",
    type: "Full-time",
    match: 81,
    skills: ["React", "CSS", "JavaScript"],
    color: "green",
  },
];

const navigation = [
  {
    label: "MENU UTAMA",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Job Recommendations", icon: BriefcaseBusiness },
      { name: "My Profile", icon: UserRound },
      { name: "Skill Analysis", icon: ChartNoAxesCombined },
    ],
  },
];

function Sidebar({ active, setActive, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 text-white">
              <Sparkles size={21} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                SkillMatch
              </h1>
              <p className="text-[10px] font-medium text-slate-400">
                SMART CAREER MATCHING
              </p>
            </div>
          </div>

          <button onClick={() => setMobileOpen(false)} className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-8">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const selected = active === item.name;

                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        setActive(item.name);
                        setMobileOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        selected
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon size={19} className="shrink-0" />
                      <span className="flex-1 whitespace-nowrap text-left">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
              PREFERENCES
            </p>

            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 hover:bg-slate-50">
              <Settings size={19} />
              Settings
            </button>
          </div>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
              B
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                Bagus
              </p>
              <p className="text-xs text-slate-400">Job Seeker</p>
            </div>
            <LogOut size={17} className="text-slate-400" />
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({ setMobileOpen }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="hidden text-xs text-slate-400 sm:block">
            Workspace / Job Seeker
          </p>
          <h2 className="text-lg font-bold text-slate-900">Dashboard</h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-500 transition hover:bg-slate-50 sm:flex">
          <Search size={16} />
          Search
          <span className="rounded bg-slate-100 px-1.5 text-xs">⌘ K</span>
        </button>

        <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50">
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <button className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
            B
          </div>
          <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700">
          <Icon size={20} />
        </div>
        <ArrowUpRight size={17} className="text-slate-300" />
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">{label}</p>
      <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </h3>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function JobCard({ job }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <BriefcaseBusiness size={21} />
          </div>

          <div className="min-w-0">
            <h4 className="truncate font-bold text-slate-900">{job.title}</h4>
            <p className="mt-1 truncate text-xs text-slate-500">
              {job.company}
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-xl bg-emerald-50 px-3 py-2 text-center">
          <p className="text-lg font-bold text-emerald-700">{job.match}%</p>
          <p className="text-[9px] font-semibold uppercase text-emerald-600">
            Match
          </p>
        </div>
      </div>

      <div className="my-4 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <MapPin size={14} /> {job.location}
        </span>
        <span className="flex items-center gap-1">
          <Clock3 size={14} /> {job.type}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-medium text-slate-600"
          >
            {skill}
          </span>
        ))}
      </div>

      <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700">
        View Recommendation
        <ArrowUpRight size={15} />
      </button>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">
      <section className="relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white md:p-9">
        <div className="relative z-10 max-w-xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
            <Sparkles size={14} />
            Intelligent Career Matching
          </div>

          <h2 className="text-2xl font-bold leading-tight md:text-3xl">
            Find the right job.
            <br />
            Grow your potential.
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-blue-100/80">
            Temukan peluang karier berdasarkan kompetensi yang kamu miliki dan
            kemampuan yang perlu dikembangkan.
          </p>

          <button className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-900 transition hover:bg-blue-50">
            Explore Recommendations
            <ArrowUpRight className="ml-2 inline" size={16} />
          </button>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-36 right-32 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BriefcaseBusiness}
          label="Job Recommendations"
          value="24"
          description="Potential matching opportunities"
        />
        <StatCard
          icon={Code2}
          label="Identified Skills"
          value="12"
          description="Domain and transferable skills"
        />
        <StatCard
          icon={GraduationCap}
          label="Profile Completion"
          value="85%"
          description="Your profile completeness"
        />
        <StatCard
          icon={Brain}
          label="Skill Categories"
          value="05"
          description="Competency areas identified"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Recommended Jobs
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Opportunities matching your competencies
              </p>
            </div>
            <button className="text-xs font-semibold text-brand-600 hover:underline">
              View all
            </button>
          </div>

          <div className="grid gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Your Competencies
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Overview of your identified skills
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800">
                Domain Skills
              </h4>
              <Code2 size={18} className="text-brand-600" />
            </div>

            {["JavaScript", "Node.js", "MySQL", "React"].map((skill, index) => (
              <div key={skill} className="mb-5 last:mb-0">
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">{skill}</span>
                  <span className="text-slate-400">
                    {["Expert", "Advanced", "Intermediate", "Advanced"][index]}
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{
                      width: ["90%", "75%", "60%", "80%"][index],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800">
                Transferable Skills
              </h4>
              <Brain size={18} className="text-emerald-600" />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Communication",
                "Problem Solving",
                "Teamwork",
                "Adaptability",
              ].map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-amber-800">
              <Sparkles size={18} />
              <h4 className="text-sm font-bold">Skill Development</h4>
            </div>
            <p className="mt-2 text-xs leading-5 text-amber-800/80">
              Identify your skill gaps and discover what you should learn to
              improve your career opportunities.
            </p>
            <button className="mt-4 text-xs font-bold text-amber-800 hover:underline">
              Explore Skill Analysis →
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 SkillMatch. Cross-Industry Job Recommendation System.
      </footer>
    </div>
  );
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        active={active}
        setActive={setActive}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="min-h-screen lg:pl-64">
        <Header setMobileOpen={setMobileOpen} />

        {active === "Dashboard" ? (
          <Dashboard />
        ) : (
          <div className="mx-auto max-w-7xl p-8">
            <h2 className="text-2xl font-bold text-slate-900">{active}</h2>
            <p className="mt-2 text-sm text-slate-500">
              Halaman ini akan kita implementasikan pada tahap berikutnya.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
