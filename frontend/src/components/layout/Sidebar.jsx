import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  UserRound,
  ChartNoAxesCombined,
  Settings,
  Sparkles,
  Building2,
  FlaskConical,
  X,
  LogOut,
} from "lucide-react";

const jobSeekerNav = [
  { name: "Dashboard",         to: "/dashboard",        icon: LayoutDashboard },
  { name: "Job Recommendations", to: "/jobs",            icon: BriefcaseBusiness },
  { name: "My Profile",        to: "/profile",          icon: UserRound },
  { name: "Skill Analysis",    to: "/skills",           icon: ChartNoAxesCombined },
];

const otherNav = [
  { name: "Company Mode",      to: "/company",          icon: Building2 },
  { name: "Research",          to: "/research",         icon: FlaskConical },
];

function NavItem({ item, onClick }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === "/dashboard"}
      onClick={onClick}
      className={({ isActive }) =>
        `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          isActive
            ? "bg-brand-50 text-brand-700"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
        }`
      }
    >
      {({ isActive }) => {
        const Icon = item.icon;
        return (
          <>
            <Icon
              size={18}
              className={`shrink-0 ${isActive ? "text-brand-600" : ""}`}
            />
            <span className="whitespace-nowrap">{item.name}</span>
          </>
        );
      }}
    </NavLink>
  );
}

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const close = () => setMobileOpen(false);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={close}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[65px] items-center justify-between border-b border-slate-100 px-5">
          <NavLink to="/" className="flex items-center gap-3" onClick={close}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900 text-white">
              <Sparkles size={18} />
            </div>
            <div>
              <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">
                SkillMatch
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                Career Matching
              </span>
            </div>
          </NavLink>
          <button
            onClick={close}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Job Seeker
            </p>
            <div className="space-y-0.5">
              {jobSeekerNav.map((item) => (
                <NavItem key={item.to} item={item} onClick={close} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Explore
            </p>
            <div className="space-y-0.5">
              {otherNav.map((item) => (
                <NavItem key={item.to} item={item} onClick={close} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Preferences
            </p>
            <NavLink
              to="/settings"
              onClick={close}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Settings size={18} className="shrink-0" />
              <span className="whitespace-nowrap">Settings</span>
            </NavLink>
          </div>
        </nav>

        {/* User card */}
        <div className="border-t border-slate-100 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
              B
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">Bagus</p>
              <p className="text-[11px] text-slate-400">Job Seeker</p>
            </div>
            <LogOut size={15} className="shrink-0 text-slate-400" />
          </div>
        </div>
      </aside>
    </>
  );
}
