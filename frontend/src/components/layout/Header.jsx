import { useLocation } from "react-router-dom";
import { Menu, Bell, Search, ChevronDown } from "lucide-react";

const routeTitles = {
  "/dashboard": { breadcrumb: "Job Seeker",   title: "Dashboard" },
  "/jobs":      { breadcrumb: "Job Seeker",   title: "Job Recommendations" },
  "/profile":   { breadcrumb: "Job Seeker",   title: "My Profile" },
  "/skills":    { breadcrumb: "Job Seeker",   title: "Skill Analysis" },
  "/company":   { breadcrumb: "Company Mode", title: "Company Dashboard" },
  "/research":  { breadcrumb: "Research",     title: "Research & Evaluation" },
  "/settings":  { breadcrumb: "Preferences",  title: "Settings" },
};

function getRouteInfo(pathname) {
  if (pathname.startsWith("/jobs/")) {
    return { breadcrumb: "Job Seeker", title: "Job Detail" };
  }
  if (pathname.startsWith("/company/candidates/")) {
    return { breadcrumb: "Company Mode", title: "Candidate Detail" };
  }
  return routeTitles[pathname] ?? { breadcrumb: "SkillMatch", title: "Page" };
}

export default function Header({ setMobileOpen }) {
  const { pathname } = useLocation();
  const { breadcrumb, title } = getRouteInfo(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-[65px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:px-7">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <p className="hidden text-[11px] text-slate-400 sm:block">{breadcrumb}</p>
          <h2 className="text-[17px] font-bold leading-tight text-slate-900">{title}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500 transition hover:bg-slate-50 sm:flex"
          aria-label="Search"
        >
          <Search size={14} />
          Search
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">⌘ K</span>
        </button>

        <button
          className="relative rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
          aria-label="Notifications"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <button className="flex items-center gap-1.5" aria-label="User menu">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            B
          </div>
          <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}
