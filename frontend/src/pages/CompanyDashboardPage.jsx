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
  Loader2,
} from "lucide-react";
import { industryClusterOptions } from "../data/mockCandidates";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { matchRequirementToCandidates } from "../utils/api";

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

// ── Candidate card (API data) ──────────────────────────────────────────────
function ApiCandidateCard({ candidate, onBookmark }) {
  const score = Math.round(candidate.score_total * 100);
  const scoreColor =
    score >= 70 ? "text-emerald-600 bg-emerald-50" :
    score >= 40 ? "text-amber-600 bg-amber-50" :
    "text-slate-600 bg-slate-100";
  const fs = candidate.field_scores;

  return (
    <Card className="flex flex-col gap-3 p-4 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">
            {candidate.full_name || `Kandidat #${candidate.candidate_id}`}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {candidate.current_position || "—"}
          </p>
          {candidate.location && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
              <MapPin size={10} /> {candidate.location}
            </p>
          )}
        </div>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${scoreColor}`}>
          {score}%
        </div>
      </div>

      {/* Field scores */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-50 p-2 text-xs">
        {[
          { label: "Skills", val: fs?.skills },
          { label: "Posisi", val: fs?.position },
          { label: "Pengalaman", val: fs?.experience },
          { label: "Lokasi", val: fs?.location },
        ].map(({ label, val }) => (
          <div key={label} className="flex items-center justify-between gap-1">
            <span className="text-slate-500">{label}</span>
            <span className="font-semibold text-slate-700">{Math.round((val ?? 0) * 100)}%</span>
          </div>
        ))}
      </div>

      {/* Matched skills */}
      {candidate.matched_skills?.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-slate-600">Matched Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {candidate.matched_skills.slice(0, 5).map((s) => (
              <Badge key={s} variant="matched" size="sm">{s}</Badge>
            ))}
            {candidate.matched_skills.length > 5 && (
              <Badge variant="default" size="sm">+{candidate.matched_skills.length - 5}</Badge>
            )}
          </div>
        </div>
      )}

      {/* Skill gap */}
      {candidate.missing_skills?.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-slate-600">Skill Gap</p>
          <div className="flex flex-wrap gap-1.5">
            {candidate.missing_skills.slice(0, 4).map((s) => (
              <Badge key={s} variant="missing" size="sm">{s}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
        <div className="flex-1 text-xs text-slate-400">
          Latency: {candidate.latency_ms?.toFixed(0) ?? "—"}ms
        </div>
        <button
          onClick={() => onBookmark(candidate.candidate_id)}
          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-brand-300 hover:text-brand-600"
        >
          {candidate.bookmarked
            ? <BookmarkCheck size={15} className="text-brand-500" />
            : <BookmarkPlus size={15} />}
        </button>
      </div>
    </Card>
  );
}
// ── Main page ──────────────────────────────────────────────────────────────
export default function CompanyDashboardPage() {
  const [candidates, setCandidates] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [lastRequirement, setLastRequirement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (form) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setLastRequirement(form);
    try {
      const skills = form.skills
        ? form.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      const results = await matchRequirementToCandidates({
        title: form.title,
        skills,
        location: form.location,
        experience: form.minExperience ? `${form.minExperience} tahun pengalaman` : "",
        education: form.education || "",
        description: form.industry,
        top_k: 20,
      });
      setCandidates(results.map((r) => ({ ...r, bookmarked: false })));
    } catch (err) {
      setError(err.message);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = (id) => {
    setCandidates((prev) =>
      prev.map((c) => (c.candidate_id === id ? { ...c, bookmarked: !c.bookmarked } : c)),
    );
  };

  const displayed = searchQuery
    ? candidates.filter(
        (c) =>
          (c.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.current_position || "").toLowerCase().includes(searchQuery.toLowerCase()),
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
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Hasil Kandidat" value={candidates.length} icon={Users} color="brand" />
        <StatCard label="Skor Tertinggi" value={candidates.length ? `${Math.round((candidates[0]?.score_total ?? 0) * 100)}%` : "—"} icon={Briefcase} color="green" />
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
                : "Isi form di atas untuk mencari kandidat"}
            </p>
            <p className="text-xs text-slate-400">Diurutkan berdasarkan skor kecocokan tertinggi</p>
          </div>
        </div>

        {/* Search bar */}
        {candidates.length > 0 && (
          <div className="relative mb-4">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama atau posisi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-brand-400 focus:outline-none focus:ring-1 focus:ring-brand-200"
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Mencari kandidat yang cocok...</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && hasSearched && displayed.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 py-16 text-center">
            <Users size={28} className="text-slate-300" />
            <p className="text-sm font-medium text-slate-500">Tidak ada kandidat yang cocok</p>
            <p className="text-xs text-slate-400">Coba ubah persyaratan lowongan</p>
          </div>
        )}

        {!loading && !hasSearched && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 py-16 text-center">
            <Briefcase size={28} className="text-slate-300" />
            <p className="text-sm font-medium text-slate-500">Belum ada pencarian</p>
            <p className="text-xs text-slate-400">Isi form persyaratan lowongan di atas lalu klik "Cari Kandidat"</p>
          </div>
        )}

        {/* Candidate grid */}
        {!loading && displayed.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((candidate) => (
              <ApiCandidateCard key={candidate.candidate_id} candidate={candidate} onBookmark={handleBookmark} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
