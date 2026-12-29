import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Shield,
  Layers,
  Brain,
  Search,
  BarChart3,
  Info,
} from "lucide-react";

function Step({ number, title, description }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-sm font-black text-white">
        {number}
      </div>
      <div>
        <p className="font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, iconClass }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className={`mb-4 inline-flex rounded-xl p-2.5 ${iconClass}`}>
        <Icon size={20} />
      </div>
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Nav */}
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-900 text-white">
              <Sparkles size={16} />
            </div>
            <span className="text-[15px] font-extrabold tracking-tight text-slate-900">SkillMatch</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-brand-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-blue-100">
            <Sparkles size={13} />
            Cross-Industry Job Recommendation System
          </div>
          <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            Find the Right Job.
            <br />
            Grow Your Potential.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-blue-100/80">
            Discover career opportunities that match your competencies, understand your skill gaps, and identify what you need to learn next.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-900 transition hover:bg-blue-50"
            >
              Find My Opportunities <ArrowRight size={16} />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore How It Works
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl space-y-8 px-5 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">How It Works</h2>
          <p className="mt-2 text-sm text-slate-500">
            Five steps from profile to personalized recommendations.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Step
            number="1"
            title="Submit Your Profile"
            description="Upload your CV in PDF format or fill in your background, skills, and experience manually."
          />
          <Step
            number="2"
            title="Extract Competencies"
            description="The system identifies domain skills (technical) and transferable skills from your submitted information."
          />
          <Step
            number="3"
            title="Compare Against Jobs"
            description="Your skill profile is matched against available job requirements using semantic similarity."
          />
          <Step
            number="4"
            title="Rank Recommendations"
            description="Jobs are ranked by a compatibility score that reflects both domain and transferable skill alignment."
          />
          <Step
            number="5"
            title="Explain the Match"
            description="For each recommendation, the system shows which skills matched, which are missing, and what to learn next."
          />
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900">Key Features</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={Brain}
              title="Semantic Skill Matching"
              description="Uses multilingual semantic embeddings to understand skills in both Indonesian and English without forced translation."
              iconClass="bg-brand-50 text-brand-700"
            />
            <FeatureCard
              icon={Layers}
              title="Two-Category Skill Weighting"
              description="Separates domain skills and transferable skills with differentiated weights to reduce cross-industry bias."
              iconClass="bg-purple-50 text-purple-700"
            />
            <FeatureCard
              icon={Search}
              title="Cross-Industry Recommendations"
              description="Covers IT, Finance, Marketing, HR/Admin, and Operational clusters so candidates are not limited to a single field."
              iconClass="bg-emerald-50 text-emerald-700"
            />
            <FeatureCard
              icon={BarChart3}
              title="Explainable Results"
              description="Every recommendation shows matched skills, missing skills, and prioritized upskilling suggestions."
              iconClass="bg-amber-50 text-amber-700"
            />
            <FeatureCard
              icon={Shield}
              title="Privacy-First Processing"
              description="Candidate profiles are processed temporarily for the current session. No personal data is permanently stored."
              iconClass="bg-green-50 text-green-700"
            />
            <FeatureCard
              icon={CheckCircle2}
              title="Skill Gap Analysis"
              description="Identifies competencies not yet reflected in your profile and explains why they are relevant for your target roles."
              iconClass="bg-red-50 text-red-700"
            />
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-brand-100 p-3 text-brand-700">
              <Shield size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-900">Your Privacy Matters</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-800">
                SkillMatch processes your CV and profile information temporarily to generate recommendations. This information is not permanently stored, retained after your session, or shared with third parties. Uploaded files are not exposed through public URLs. We do not collect analytics or tracking data about your career information.
              </p>
              <div className="mt-4 flex items-start gap-2">
                <Info size={13} className="mt-0.5 shrink-0 text-brand-600" />
                <p className="text-xs text-brand-700">
                  This is a research prototype. The backend processing, log handling, and temporary file management are part of the ongoing implementation work described in the research methodology.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-900 text-white">
                  <Sparkles size={14} />
                </div>
                <span className="font-bold text-slate-800">SkillMatch</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Cross-Industry Job Recommendation System · Academic Research Project
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Based on Two-Sided Semantic Skill-Gap Matching methodology.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <Link to="/dashboard" className="hover:text-brand-600">Job Seeker</Link>
              <Link to="/company"   className="hover:text-brand-600">Company Mode</Link>
              <Link to="/research"  className="hover:text-brand-600">Research</Link>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">
            © 2025 SkillMatch. Candidate profile data is processed temporarily and not permanently stored.
          </p>
        </div>
      </footer>
    </div>
  );
}
