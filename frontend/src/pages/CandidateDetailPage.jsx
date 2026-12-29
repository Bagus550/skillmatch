import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Clock,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Users,
  Star,
} from "lucide-react";
import { mockCandidates } from "../data/mockCandidates";
import Badge from "../components/common/Badge";
import Card from "../components/common/Card";

// ── Score breakdown bar ────────────────────────────────────────────────────
function ScoreBar({ label, value, color = "bg-brand-500" }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-700">{value}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-100">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function CandidateDetailPage() {
  const { candidateId } = useParams();
  const candidate = mockCandidates.find((c) => c.id === candidateId);

  if (!candidate) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-center">
        <p className="text-sm text-slate-500">Kandidat tidak ditemukan.</p>
        <Link to="/company" className="mt-3 inline-block text-xs text-brand-600 hover:underline">
          ← Kembali ke Company Mode
        </Link>
      </div>
    );
  }

  const scoreColor =
    candidate.matchScore >= 85
      ? "text-emerald-600 bg-emerald-50"
      : candidate.matchScore >= 70
      ? "text-amber-600 bg-amber-50"
      : "text-red-600 bg-red-50";

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 md:p-8">
      {/* Back */}
      <Link
        to="/company"
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-600"
      >
        <ArrowLeft size={12} /> Kembali ke Company Mode
      </Link>

      {/* Header card */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-brand-600">{candidate.id}</span>
              <Badge variant="domain">{candidate.industryCluster}</Badge>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                Profil Sintetis
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-slate-900">{candidate.currentRole}</h2>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1"><MapPin size={11} /> {candidate.location}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> {candidate.experienceYears} tahun pengalaman</span>
              <span className="flex items-center gap-1"><GraduationCap size={11} /> {candidate.education}</span>
            </div>
          </div>

          {/* Match score */}
          <div className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl text-center ${scoreColor}`}>
            <span className="text-2xl font-bold leading-none">{candidate.matchScore}</span>
            <span className="mt-0.5 text-xs font-medium">% cocok</span>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600">{candidate.summary}</p>

        {/* Disclaimer */}
        <div className="mt-4 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-700">
          <strong>Catatan:</strong> Profil ini adalah kandidat sintetis untuk keperluan simulasi penelitian.
          Ini bukan individu nyata. Skor kecocokan bersifat ilustratif.
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Matched skills */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2 text-emerald-700">
              <CheckCircle2 size={15} />
              <p className="text-sm font-semibold">Matched Skills ({candidate.matchedSkills.length})</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {candidate.matchedSkills.map((s) => (
                <Badge key={s} variant="matched">{s}</Badge>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Skill yang ditemukan pada profil kandidat dan persyaratan lowongan.
            </p>
          </Card>

          {/* Missing skills */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2 text-red-600">
              <AlertCircle size={15} />
              <p className="text-sm font-semibold">Skill Gap ({candidate.missingSkills.length})</p>
            </div>
            {candidate.missingSkills.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {candidate.missingSkills.map((s) => (
                    <Badge key={s} variant="missing">{s}</Badge>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Skill yang diminta lowongan tetapi tidak ditemukan pada profil kandidat ini.
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500">Tidak ada skill gap untuk lowongan ini.</p>
            )}
          </Card>

          {/* Domain skills */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Briefcase size={15} className="text-brand-600" />
              <p className="text-sm font-semibold text-slate-800">Domain Skills</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {candidate.domainSkills.map((s) => (
                <Badge key={s} variant="domain">{s}</Badge>
              ))}
            </div>
          </Card>

          {/* Transferable skills */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Users size={15} className="text-purple-600" />
              <p className="text-sm font-semibold text-slate-800">Transferable Skills</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {candidate.transferableSkills.map((s) => (
                <Badge key={s} variant="transferable">{s}</Badge>
              ))}
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Score detail */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Star size={15} className="text-amber-500" />
              <p className="text-sm font-semibold text-slate-800">Rincian Skor</p>
            </div>
            <div className="space-y-3">
              <ScoreBar label="Skills" value={Math.min(100, candidate.matchScore + 3)} />
              <ScoreBar label="Posisi" value={Math.max(50, candidate.matchScore - 8)} color="bg-purple-400" />
              <ScoreBar label="Pengalaman" value={Math.max(40, candidate.matchScore - 15)} color="bg-amber-400" />
              <ScoreBar label="Lokasi" value={Math.max(30, candidate.matchScore - 20)} color="bg-emerald-400" />
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Rincian per field adalah ilustrasi. Nilai aktual akan dihitung oleh backend.
            </p>
          </Card>

          {/* Profile info */}
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <BookOpen size={15} className="text-slate-600" />
              <p className="text-sm font-semibold text-slate-800">Profil Singkat</p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Kluster Industri</span>
                <span className="font-medium text-slate-700">{candidate.industryCluster}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pengalaman</span>
                <span className="font-medium text-slate-700">{candidate.experienceYears} tahun</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pendidikan</span>
                <span className="font-medium text-slate-700 text-right max-w-[55%]">{candidate.education.split(",")[0]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lokasi</span>
                <span className="font-medium text-slate-700">{candidate.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Domain Skills</span>
                <span className="font-medium text-slate-700">{candidate.domainSkills.length}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
