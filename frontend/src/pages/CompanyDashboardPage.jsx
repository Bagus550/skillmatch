import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Search,
  Users,
  Briefcase,
  ChevronRight,
  BookmarkPlus,
  BookmarkCheck,
  Filter,
  Plus,
  ArrowUpRight,
  MapPin,
  GraduationCap,
  Clock,
} from "lucide-react";
import { mockCandidates, filterCandidates, industryClusterOptions } from "../data/mockCandidates";
import { mockJobs } from "../data/mockJobs";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

// ── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color = "brand" }) {
  const colorMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-500",
  };
  return (
    <Card className="flex items-center gap-4 p-4">
      <div className={`rounded-xl p-3 ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-900">{value}</p>
      </div>
    </Card>
  );
}

// ── Score ring ─────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const color =
    score >= 85 ? "text-emerald-600 bg-emerald-50" : score >= 70 ? "text-amber-600 bg-amber-50" : "text-red-600 bg-red-50";
  return (
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${color}`}>
      {score}%
    </div>
  );
}

// ── Candidate card ─────────────────────────────────────────────────────────
function CandidateCard({ candidate, onBookmark }) {
  return (
    <Card className="flex flex-col gap-3 p-4 transition hover:shadow-md">
      {/* header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-brand-600">{candidate.id}</span>
            <Badge variant="domain" size="sm">{candidate.industryCluster}</Badge>
          </div>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{candidate.currentRole}</p>
        </div>
        <ScoreRing score={candidate.matchScore} />
      </div>

      {/* meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <MapPin size={11} /> {candidate.location}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={11} /> {candidate.experienceYears} thn pengalaman
        </span>
        <span className="flex items-center gap-1">
          <GraduationCap size={11} /> {candidate.education.split(",")[0]}
        </span>
      </div>

      {/* summary */}
      <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">{candidate.summary}</p>

      {/* matched skills */}
      <div>
        <p className="mb-1 text-xs font-medium text-slate-600">Matched Skills</p>
        <div className="flex flex-wrap gap-1.5">
          {candidate.matchedSkills.slice(0, 5).map((s) => (
            <Badge key={s} variant="matched" size="sm">{s}</Badge>
          ))}
          {candidate.matchedSkills.length > 5 && (
            <Badge variant="default" size="sm">+{candidate.matchedSkills.length - 5}</Badge>
          )}
        </div>
      </div>

      {/* missing skills */}
      {candidate.missingSkills.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-slate-600">Skill Gap</p>
          <div className="flex flex-wrap gap-1.5">
            {candidate.missingSkills.map((s) => (
              <Badge key={s} variant="missing" size="sm">{s}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* actions */}
      <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
        <Link
          to={`/company/candidates/${candidate.id}`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
        >
          Lihat Detail <ArrowUpRight size={12} />
        </Link>
        <button
          onClick={() => onBookmark(candidate.id)}
          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-brand-300 hover:text-brand-600"
          title={candidate.bookmarked ? "Hapus bookmark" : "Simpan kandidat"}
        >
          {candidate.bookmarked ? <BookmarkCheck size={15} className="text-brand-500" /> : <BookmarkPlus size={15} />}
        </button>
      </div>
    </Card>
  );
}

// ── Job requirement form ───────────────────────────────────────────────────
function RequirementForm({ onSearch }) {
  const [form, setForm] = useState({
    title: "",
    skills: "",
    industry: "IT",
    location: "",
    minExperience: "",
    education: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(form);
  };

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="rounded-lg bg-brand-50 p-2 text-brand-600">
          <Briefcase size={16} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">Input Persyaratan Lowongan</p>
          <p className="text-xs text-slate-500">Masukkan detail lowongan untuk mendapatkan rekomendasi kandidat</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Judul Posisi *</label>
            <input
              type="text"
              required
              placeholder="misal: Backend Developer"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Kluster Industri</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            >
              {["IT", "Finance", "Marketing", "HR/Admin", "Operational"].map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Skills yang Dibutuhkan</label>
          <input
            type="text"
            placeholder="misal: Node.js, PostgreSQL, Docker, REST API"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
          />
          <p className="mt-0.5 text-xs text-slate-400">Pisahkan dengan koma</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Lokasi</label>
            <input
              type="text"
              placeholder="Jakarta"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Min. Pengalaman</label>
            <select
              value={form.minExperience}
              onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            >
              <option value="">Tidak Ditentukan</option>
              <option value="0">Fresh Graduate</option>
              <option value="1">1+ tahun</option>
              <option value="2">2+ tahun</option>
              <option value="3">3+ tahun</option>
              <option value="5">5+ tahun</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Pendidikan Min.</label>
            <select
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            >
              <option value="">Tidak Ditentukan</option>
              <option value="SMA/SMK">SMA/SMK</option>
              <option value="D3">D3</option>
              <option value="S1">S1</option>
              <option value="S2">S2</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button type="submit" variant="primary" size="md">
            <Search size={14} className="mr-1.5" />
            Cari Kandidat
          </Button>
        </div>
      </form>
    </Card>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function CompanyDashboardPage() {
  const [candidates, setCandidates] = useState(() => filterCandidates());
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [lastRequirement, setLastRequirement] = useState(null);

  const handleSearch = (form) => {
    setLastRequirement(form);
    setHasSearched(true);
    // Filter mock candidates by industry from the form
    const filtered = filterCandidates({ industryCluster: form.industry === "All" ? "All" : form.industry });
    setCandidates(filtered);
    setSelectedIndustry(form.industry);
  };

  const handleIndustryFilter = (industry) => {
    setSelectedIndustry(industry);
    setCandidates(filterCandidates({ industryCluster: industry }));
  };

  const handleBookmark = (id) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, bookmarked: !c.bookmarked } : c)),
    );
  };

  const displayed = searchQuery
    ? candidates.filter(
        (c) =>
          c.currentRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.domainSkills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    : candidates;

  const bookmarkedCount = candidates.filter((c) => c.bookmarked).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
      {/* Page header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Company Mode</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Reverse matching — temukan kandidat sintetis yang cocok dengan persyaratan lowongan Anda.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
          <Building2 size={12} />
          Mode Simulasi Penelitian
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3.5">
        <p className="text-xs leading-relaxed text-brand-800">
          <strong>Catatan:</strong> Semua kandidat yang ditampilkan adalah profil sintetis untuk keperluan simulasi penelitian.
          Mereka <strong>bukan individu nyata</strong> dan tidak mewakili data pelamar kerja sebenarnya.
          Skor kecocokan bersifat ilustratif dan belum divalidasi secara eksperimental.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Kandidat" value={mockCandidates.length} icon={Users} color="brand" />
        <StatCard label="Kluster IT" value={mockCandidates.filter((c) => c.industryCluster === "IT").length} icon={Briefcase} color="green" />
        <StatCard label="Lowongan Aktif" value={mockJobs.length} icon={Building2} color="amber" />
        <StatCard label="Disimpan" value={bookmarkedCount} icon={BookmarkCheck} color="slate" />
      </div>

      {/* Requirement form */}
      <RequirementForm onSearch={handleSearch} />

      {/* Results section */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {hasSearched
                ? `Hasil untuk: "${lastRequirement?.title}" (${displayed.length} kandidat)`
                : `Semua Kandidat Sintetis (${displayed.length})`}
            </p>
            <p className="text-xs text-slate-400">Diurutkan berdasarkan skor kecocokan tertinggi</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Industry filter chips */}
            {industryClusterOptions.slice(0, 4).map((ind) => (
              <button
                key={ind}
                onClick={() => handleIndustryFilter(ind)}
                className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                  selectedIndustry === ind
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-600"
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan peran, ID, atau skill..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
          />
        </div>

        {/* Candidate grid */}
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 py-16 text-center">
            <Users size={28} className="text-slate-300" />
            <p className="text-sm font-medium text-slate-500">Tidak ada kandidat yang cocok</p>
            <p className="text-xs text-slate-400">Coba ubah filter atau persyaratan lowongan</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} onBookmark={handleBookmark} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
