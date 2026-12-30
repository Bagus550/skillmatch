import { useState, useEffect } from "react";
import {
  FlaskConical,
  Database,
  BookOpen,
  BarChart3,
  Layers,
  Info,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Code2,
  Shuffle,
  Scale,
  FileSearch,
  ArrowRight,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react";
import Card from "../components/common/Card";
import { getEvaluationStats, runEvaluation } from "../utils/api";

// ── Tabs ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dataset",     label: "Dataset",          icon: Database    },
  { id: "methodology", label: "Metodologi",        icon: BookOpen    },
  { id: "comparison",  label: "Perbandingan Model",icon: BarChart3   },
  { id: "ablation",    label: "Ablation Study",    icon: Layers      },
];

// ── Reusable section header ────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-brand-50 p-2 text-brand-600">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}

// ── Pending metric cell ────────────────────────────────────────────────────
function PendingCell() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
      <AlertCircle size={10} /> Belum dijalankan
    </span>
  );
}

// ── Dataset tab ────────────────────────────────────────────────────────────
function DatasetTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getEvaluationStats()
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3.5">
        <div className="flex items-start gap-2">
          <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
          <p className="text-xs leading-relaxed text-brand-800">
            Statistik berikut diambil langsung dari database produksi. Profil kandidat adalah data sintetis
            yang dibuat khusus untuk keperluan penelitian — bukan individu nyata.
          </p>
        </div>
      </div>

      {/* Live stats */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Memuat statistik dataset...
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-700">
          Gagal memuat statistik: {error}
        </div>
      )}
      {stats && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { label: "Total Lowongan", value: stats.total_jobs.toLocaleString("id") },
              { label: "Lowongan Aktif", value: stats.active_jobs.toLocaleString("id") },
              { label: "Kandidat Sintetis", value: stats.total_candidates.toLocaleString("id") },
            ].map((s) => (
              <Card key={s.label} className="p-4">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
              </Card>
            ))}
          </div>

          {/* Cluster distribution */}
          <Card className="p-4">
            <SectionHeader
              icon={Layers}
              title="Distribusi Kluster Industri (Lowongan Aktif)"
              subtitle="Data real dari database"
            />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-2 text-left font-medium text-slate-600">Kluster</th>
                    <th className="pb-2 text-right font-medium text-slate-600">Jumlah</th>
                    <th className="pb-2 text-right font-medium text-slate-600">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats.cluster_distribution.map((c) => (
                    <tr key={c.cluster}>
                      <td className="py-2 font-medium text-slate-800">{c.cluster}</td>
                      <td className="py-2 text-right text-slate-600">{c.count.toLocaleString("id")}</td>
                      <td className="py-2 text-right text-slate-500">
                        {((c.count / stats.active_jobs) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Source distribution */}
          <Card className="p-4">
            <SectionHeader
              icon={Database}
              title="Distribusi Sumber Data"
              subtitle="Job board asal dataset"
            />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-2 text-left font-medium text-slate-600">Sumber</th>
                    <th className="pb-2 text-right font-medium text-slate-600">Jumlah Aktif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stats.source_distribution.map((s) => (
                    <tr key={s.source}>
                      <td className="py-2 font-medium text-slate-800">{s.source}</td>
                      <td className="py-2 text-right text-slate-600">{s.count.toLocaleString("id")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Synthetic candidates note */}
      <Card className="p-4">
        <SectionHeader
          icon={FlaskConical}
          title="Profil Kandidat Sintetis"
          subtitle="Dibuat untuk keperluan simulasi penelitian"
        />
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          {[
            { label: "File", value: "synthetic_candidates.csv" },
            { label: "Kolom", value: "candidate_id, name, target_cluster, experience_level, years_exp, education, current_role, summary, skills" },
            { label: "Bahasa", value: "Indonesia (Bilingual)" },
            { label: "Catatan", value: "Semua profil adalah fiktif. Tidak mewakili data pribadi nyata." },
          ].map((item) => (
            <div key={item.label}>
              <p className="font-medium text-slate-600">{item.label}</p>
              <p className="mt-0.5 text-slate-500">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── Methodology tab ────────────────────────────────────────────────────────
function MethodologyTab() {
  const steps = [
    {
      num: "01",
      title: "Proteksi Token Teknis",
      description:
        "Sebelum pembersihan teks dilakukan, token teknis seperti Node.js, C++, C#, .NET, React.js, dan jQuery diidentifikasi dan dilindungi menggunakan regex khusus. Ini mencegah tokenisasi generik yang merusak simbol penting.",
      issue:
        'Fitria dkk. (2024) menggunakan regex generik yang mengubah "Node.js" → "node j" dan "jQuery" → "j query".',
      fix: "Daftar token teknis yang dilindungi sebelum pipeline preprocessing dimulai.",
    },
    {
      num: "02",
      title: "Preprocessing Bilingual",
      description:
        "Teks dipertahankan dalam bahasa aslinya (Indonesia/Inggris) tanpa terjemahan paksa. Normalisasi whitespace dan case dilakukan secara terkontrol. Stopword removal mempertimbangkan keduanya.",
      issue: "Fitria dkk. (2024) menggunakan Google Translate untuk menerjemahkan ke Inggris, menghasilkan artefak bilingual.",
      fix: "Corpus bilingual diproses langsung tanpa terjemahan wajib.",
    },
    {
      num: "03",
      title: "Vektorisasi TF-IDF per Field",
      description:
        "Alih-alih menggabungkan semua atribut menjadi satu kolom tags, setiap field (skills, posisi, pengalaman, lokasi) diproses dan divektorisasi secara terpisah menggunakan TF-IDF.",
      issue: "Flat concatenation menyebabkan posisi yang berbeda memiliki vektor yang terlalu mirip.",
      fix: "Satu TfidfVectorizer per field dengan corpus yang dibangun secara konsisten.",
    },
    {
      num: "04",
      title: "Cosine Similarity per Field",
      description:
        "Kemiripan antara kandidat dan lowongan dihitung secara terpisah untuk setiap field. Vektor kosong ditangani secara eksplisit (nilai 0) tanpa menghasilkan NaN.",
      issue: "Single-vector approach menghilangkan kepentingan relatif setiap atribut.",
      fix: "Sparse matrix cosine similarity dengan kebijakan empty field yang terdokumentasi.",
    },
    {
      num: "05",
      title: "Field-Weighted Scoring",
      description: (
        <span>
          Skor akhir dihitung menggunakan bobot yang ditetapkan:{" "}
          <span className="font-mono font-medium text-brand-700">
            Score = 0.45·S_s + 0.30·S_p + 0.15·S_e + 0.10·S_l
          </span>
          . Bobot disimpan dalam satu konfigurasi terpusat dan divalidasi totalnya = 1.0.
        </span>
      ),
      issue: "Fitria dkk. (2024) tidak membedakan kepentingan setiap atribut (implicit equal weight).",
      fix: "Bobot eksplisit per field dengan validasi otomatis.",
    },
    {
      num: "06",
      title: "Two-Sided Matching",
      description:
        "Fungsi scoring yang sama digunakan untuk dua arah: Candidate-to-Job (pencari kerja mendapat rekomendasi lowongan) dan Job-to-Candidate (HR mendapat rekomendasi kandidat). Simetri fungsi diuji secara otomatis.",
      issue: "Sistem sebelumnya hanya mendukung satu arah (Candidate-to-Job).",
      fix: "Satu fungsi score_match(C, J) yang dipanggil dari dua antarmuka berbeda.",
    },
    {
      num: "07",
      title: "Matched Skills & Skill Gap",
      description:
        "Skill yang ditemukan pada profil kandidat dan persyaratan lowongan dilaporkan sebagai matched skills. Skill yang ada di persyaratan tetapi tidak ditemukan pada profil dilaporkan sebagai skill gap. Alias skill dinormalisasi melalui kamus yang transparan.",
      issue: "Sistem sebelumnya tidak menyediakan penjelasan detail kecocokan atau skill yang kurang.",
      fix: "Output rekomendasi menyertakan matched skills, missing skills, dan skor per field.",
    },
  ];

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <SectionHeader
          icon={Code2}
          title="Pipeline Rekomendasi"
          subtitle="Alur pemrosesan dari input teks mentah hingga output rekomendasi terurut"
        />

        {/* visual pipeline */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {["Raw Text", "Token Protection", "Preprocessing", "TF-IDF / Field", "Cosine Sim / Field", "Field Weighting", "Ranking", "Skill Gap"].map((step, i, arr) => (
            <span key={step} className="flex items-center gap-2">
              <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 font-medium text-brand-700">
                {step}
              </span>
              {i < arr.length - 1 && <ChevronRight size={12} className="text-slate-300" />}
            </span>
          ))}
        </div>
      </Card>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step) => (
          <Card key={step.num} className="p-4">
            <div className="flex items-start gap-4">
              <span className="shrink-0 font-mono text-lg font-bold text-brand-200">{step.num}</span>
              <div className="min-w-0 space-y-2">
                <p className="text-sm font-semibold text-slate-800">{step.title}</p>
                <p className="text-xs leading-relaxed text-slate-600">{step.description}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg bg-red-50 p-2.5">
                    <p className="mb-0.5 text-xs font-medium text-red-700">Masalah sebelumnya</p>
                    <p className="text-xs leading-relaxed text-red-600">{step.issue}</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2.5">
                    <p className="mb-0.5 text-xs font-medium text-emerald-700">Solusi yang diusulkan</p>
                    <p className="text-xs leading-relaxed text-emerald-700">{step.fix}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Scoring formula */}
      <Card className="p-4">
        <SectionHeader
          icon={Scale}
          title="Rumus Skor Simetris"
          subtitle="Digunakan identik untuk kedua arah matching"
        />
        <div className="mt-4 rounded-xl bg-slate-50 p-4 font-mono text-sm text-slate-800">
          Score(C, J) = 0.45 × Sim(C_skill, J_skill)
          <br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.30 × Sim(C_posisi, J_posisi)
          <br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.15 × Sim(C_exp, J_exp)
          <br />
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.10 × Sim(C_lokasi, J_lokasi)
        </div>
        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-4">
          {[
            { comp: "S_s", label: "Skills", weight: "0.45", color: "bg-brand-50 text-brand-700" },
            { comp: "S_p", label: "Posisi", weight: "0.30", color: "bg-purple-50 text-purple-700" },
            { comp: "S_e", label: "Pengalaman & Pendidikan", weight: "0.15", color: "bg-amber-50 text-amber-700" },
            { comp: "S_l", label: "Lokasi", weight: "0.10", color: "bg-emerald-50 text-emerald-700" },
          ].map((w) => (
            <div key={w.comp} className={`rounded-lg p-2.5 ${w.color}`}>
              <p className="font-mono font-bold">{w.comp}</p>
              <p className="font-medium">{w.label}</p>
              <p className="text-xs opacity-70">Bobot: {w.weight}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── Comparison tab ─────────────────────────────────────────────────────────
function ComparisonTab() {
  const [results, setResults] = useState({ proposed: null, baseline: null });
  const [loading, setLoading] = useState({ proposed: false, baseline: false });
  const [direction, setDirection] = useState("candidate_to_job");
  const [error, setError] = useState(null);

  const run = async (model) => {
    setLoading((p) => ({ ...p, [model]: true }));
    setError(null);
    try {
      const data = await runEvaluation({ direction, model, top_k: 10 });
      setResults((p) => ({ ...p, [model]: data }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading((p) => ({ ...p, [model]: false }));
    }
  };

  const runBoth = async () => {
    setError(null);
    setLoading({ proposed: true, baseline: true });
    try {
      const [proposed, baseline] = await Promise.all([
        runEvaluation({ direction, model: "proposed", top_k: 10 }),
        runEvaluation({ direction, model: "baseline", top_k: 10 }),
      ]);
      setResults({ proposed, baseline });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading({ proposed: false, baseline: false });
    }
  };

  const isLoading = loading.proposed || loading.baseline;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-100 bg-amber-50 p-3.5">
        <div className="flex items-start gap-2">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-xs leading-relaxed text-amber-800">
            Evaluasi menggunakan relevansi heuristik (cluster + skill overlap) sebagai proxy ground truth.
            Label relevansi manual yang divalidasi oleh anotator diperlukan untuk hasil penelitian final.
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Arah Matching</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none"
            >
              <option value="candidate_to_job">Candidate → Job</option>
              <option value="job_to_candidate">Job → Candidate</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={runBoth}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              Jalankan Evaluasi
            </button>
          </div>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </Card>

      {/* Model descriptions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Baseline</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">Flat Tags + TF-IDF</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Semua field digabung menjadi satu string sebelum vektorisasi. Mengikuti pendekatan Fitria dkk. (2024).
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-500">
            <li className="flex items-center gap-1.5"><AlertCircle size={10} className="text-red-400" /> Bobot implisit</li>
            <li className="flex items-center gap-1.5"><AlertCircle size={10} className="text-red-400" /> Rentan overlapping</li>
          </ul>
          {results.baseline && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs space-y-1">
              <p><span className="font-medium">Precision@10:</span> <span className="font-mono text-slate-800">{results.baseline.avg_precision.toFixed(4)}</span></p>
              <p><span className="font-medium">NDCG@10:</span> <span className="font-mono text-slate-800">{results.baseline.avg_ndcg.toFixed(4)}</span></p>
              <p><span className="font-medium">Avg Latency:</span> <span className="font-mono text-slate-800">{results.baseline.avg_latency_ms.toFixed(1)} ms</span></p>
              <p><span className="font-medium">Query count:</span> {results.baseline.results.length}</p>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <p className="text-xs font-medium text-brand-600 uppercase tracking-wide">Proposed</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">Field-Weighted Two-Sided</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Similarity per field dengan bobot eksplisit. Token teknis dilindungi. Two-sided matching.
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-500">
            <li className="flex items-center gap-1.5"><CheckCircle2 size={10} className="text-emerald-500" /> Bobot eksplisit per field</li>
            <li className="flex items-center gap-1.5"><CheckCircle2 size={10} className="text-emerald-500" /> Token teknis terlindungi</li>
          </ul>
          {results.proposed && (
            <div className="mt-3 rounded-lg bg-brand-50 p-3 text-xs space-y-1">
              <p><span className="font-medium">Precision@10:</span> <span className="font-mono text-brand-800">{results.proposed.avg_precision.toFixed(4)}</span></p>
              <p><span className="font-medium">NDCG@10:</span> <span className="font-mono text-brand-800">{results.proposed.avg_ndcg.toFixed(4)}</span></p>
              <p><span className="font-medium">Avg Latency:</span> <span className="font-mono text-brand-800">{results.proposed.avg_latency_ms.toFixed(1)} ms</span></p>
              <p><span className="font-medium">Query count:</span> {results.proposed.results.length}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Per-query results table */}
      {(results.proposed || results.baseline) && (
        <Card className="p-4">
          <p className="mb-3 text-sm font-semibold text-slate-800">Hasil Per Query</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-2 text-left font-medium text-slate-600">Query</th>
                  <th className="pb-2 text-right font-medium text-slate-600">P@10 Baseline</th>
                  <th className="pb-2 text-right font-medium text-slate-600">P@10 Proposed</th>
                  <th className="pb-2 text-right font-medium text-slate-600">NDCG Baseline</th>
                  <th className="pb-2 text-right font-medium text-slate-600">NDCG Proposed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(results.proposed?.results || results.baseline?.results || []).map((r, i) => {
                  const b = results.baseline?.results?.[i];
                  const p = results.proposed?.results?.[i];
                  return (
                    <tr key={r.query_id}>
                      <td className="py-2 font-mono text-slate-700 max-w-[160px] truncate">{r.query_id}</td>
                      <td className="py-2 text-right text-slate-500">{b ? b.precision_at_k.toFixed(3) : "—"}</td>
                      <td className="py-2 text-right font-semibold text-brand-700">{p ? p.precision_at_k.toFixed(3) : "—"}</td>
                      <td className="py-2 text-right text-slate-500">{b ? b.ndcg_at_k.toFixed(3) : "—"}</td>
                      <td className="py-2 text-right font-semibold text-brand-700">{p ? p.ndcg_at_k.toFixed(3) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── Ablation tab ───────────────────────────────────────────────────────────
function AblationTab() {
  const CONFIGS = [
    { model: "proposed",               name: "Full Proposed Model",       badge: "Utama",    badgeColor: "bg-brand-100 text-brand-700",  desc: "Field-weighted TF-IDF + cosine similarity per field + token protection + two-sided matching + skill gap" },
    { model: "ablation_no_weight",     name: "Tanpa Field Weighting",     badge: null,       badgeColor: "",                             desc: "Equal weight (0.25 per field) — menghapus pembobotan berbeda antar field" },
    { model: "ablation_no_tokenprotect", name: "Tanpa Token Protection",  badge: null,       badgeColor: "",                             desc: "Preprocessing standar tanpa pelindungan token teknis (Node.js → node js, C++ → c)" },
    { model: "ablation_no_skillgap",   name: "Tanpa Skill Gap Output",    badge: null,       badgeColor: "",                             desc: "Scoring identik dengan proposed, hanya output skill gap dihilangkan (tidak mempengaruhi ranking)" },
    { model: "baseline",               name: "Baseline Flat Tags",        badge: "Baseline", badgeColor: "bg-slate-100 text-slate-600",  desc: "Semua field digabung sebelum TF-IDF — metode Fitria dkk. (2024)" },
  ];

  const [direction, setDirection] = useState("candidate_to_job");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);

  const runOne = async (model) => {
    setLoading((p) => ({ ...p, [model]: true }));
    setError(null);
    try {
      const data = await runEvaluation({ direction, model, top_k: 10 });
      setResults((p) => ({ ...p, [model]: data }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading((p) => ({ ...p, [model]: false }));
    }
  };

  const runAll = async () => {
    setError(null);
    const newLoading = {};
    CONFIGS.forEach((c) => (newLoading[c.model] = true));
    setLoading(newLoading);
    try {
      const all = await Promise.all(
        CONFIGS.map((c) => runEvaluation({ direction, model: c.model, top_k: 10 }))
      );
      const newResults = {};
      CONFIGS.forEach((c, i) => (newResults[c.model] = all[i]));
      setResults(newResults);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading({});
    }
  };

  const anyLoading = Object.values(loading).some(Boolean);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-3.5">
        <div className="flex items-start gap-2">
          <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
          <p className="text-xs leading-relaxed text-brand-800">
            Ablation study mengukur kontribusi setiap komponen sistem. Semua konfigurasi
            dijalankan pada dataset dan ground truth yang sama (relevansi heuristik: cluster + skill overlap).
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Arah Matching</label>
            <select
              value={direction}
              onChange={(e) => { setDirection(e.target.value); setResults({}); }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none"
            >
              <option value="candidate_to_job">Candidate → Job</option>
              <option value="job_to_candidate">Job → Candidate</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={runAll}
              disabled={anyLoading}
              className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {anyLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              Jalankan Semua
            </button>
          </div>
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </Card>

      {/* Config cards */}
      <Card className="p-4">
        <SectionHeader icon={Shuffle} title="Konfigurasi Ablation" subtitle="Lima konfigurasi diuji pada dataset evaluasi yang sama" />
        <div className="mt-4 space-y-3">
          {CONFIGS.map((c, i) => {
            const r = results[c.model];
            const isLoading = loading[c.model];
            return (
              <div key={c.model} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3.5">
                <span className="mt-0.5 shrink-0 font-mono text-xs font-bold text-slate-300">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold text-slate-800">{c.name}</p>
                    {c.badge && (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c.badgeColor}`}>
                        {c.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{c.desc}</p>
                  {r && (
                    <div className="mt-2 flex flex-wrap gap-4 text-xs">
                      <span><span className="text-slate-500">P@10: </span><span className="font-mono font-semibold text-slate-800">{r.avg_precision.toFixed(4)}</span></span>
                      <span><span className="text-slate-500">NDCG@10: </span><span className="font-mono font-semibold text-slate-800">{r.avg_ndcg.toFixed(4)}</span></span>
                      <span><span className="text-slate-500">Latency: </span><span className="font-mono text-slate-700">{r.avg_latency_ms.toFixed(1)}ms</span></span>
                      <span><span className="text-slate-500">Queries: </span><span className="font-mono text-slate-700">{r.results.length}</span></span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => runOne(c.model)}
                  disabled={isLoading || anyLoading}
                  className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-brand-300 hover:text-brand-600 disabled:opacity-40"
                  title="Jalankan satu konfigurasi ini"
                >
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Summary comparison table */}
      {Object.keys(results).length > 0 && (
        <Card className="p-4">
          <p className="mb-3 text-sm font-semibold text-slate-800">Ringkasan Perbandingan</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-2 text-left font-medium text-slate-600">Konfigurasi</th>
                  <th className="pb-2 text-right font-medium text-slate-600">P@10</th>
                  <th className="pb-2 text-right font-medium text-slate-600">NDCG@10</th>
                  <th className="pb-2 text-right font-medium text-slate-600">Latency (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {CONFIGS.map((c) => {
                  const r = results[c.model];
                  if (!r) return null;
                  const isProposed = c.model === "proposed";
                  return (
                    <tr key={c.model} className={isProposed ? "bg-brand-50/50" : ""}>
                      <td className={`py-2 font-medium ${isProposed ? "text-brand-700" : "text-slate-700"}`}>
                        {c.name}
                      </td>
                      <td className={`py-2 text-right font-mono ${isProposed ? "font-bold text-brand-700" : "text-slate-600"}`}>
                        {r.avg_precision.toFixed(4)}
                      </td>
                      <td className={`py-2 text-right font-mono ${isProposed ? "font-bold text-brand-700" : "text-slate-600"}`}>
                        {r.avg_ndcg.toFixed(4)}
                      </td>
                      <td className="py-2 text-right font-mono text-slate-500">
                        {r.avg_latency_ms.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Ground truth protocol */}
      <Card className="p-4">
        <SectionHeader icon={FileSearch} title="Protokol Ground Truth" subtitle="Label relevansi disiapkan secara manual dan didokumentasikan" />
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          {[
            { title: "Kriteria Relevansi", body: "Lowongan dianggap relevan jika skill yang diminta mencakup ≥60% skill kandidat ATAU judul posisi menunjukkan kesamaan domain yang jelas." },
            { title: "Skala Label", body: "Biner: 1 (relevan) / 0 (tidak relevan). Semua pasangan yang dievaluasi akan didokumentasikan beserta alasan penilaian." },
            { title: "Jumlah Query Uji", body: "Minimal 5 kategori posisi untuk Candidate-to-Job; 5-10 lowongan untuk Job-to-Candidate." },
            { title: "Reproducibility", body: "Dataset, konfigurasi, dan log eksperimen disimpan agar hasil dapat direproduksi. Skor algoritma tidak digunakan sebagai label relevansi." },
          ].map((item) => (
            <div key={item.title} className="rounded-lg bg-slate-50 p-3">
              <p className="font-medium text-slate-700">{item.title}</p>
              <p className="mt-1 leading-relaxed text-slate-500">{item.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}


// ── Main page ──────────────────────────────────────────────────────────────
export default function ResearchPage() {
  const [activeTab, setActiveTab] = useState("dataset");

  const tabContent = {
    dataset:     <DatasetTab />,
    methodology: <MethodologyTab />,
    comparison:  <ComparisonTab />,
    ablation:    <AblationTab />,
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 md:p-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Research &amp; Evaluation</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Metodologi penelitian, ikhtisar dataset, perbandingan model, dan ablation study.
        </p>
      </div>

      {/* Top integrity notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3.5">
        <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
        <p className="text-xs leading-relaxed text-brand-800">
          Halaman ini adalah antarmuka demonstrasi akademis.
          Nilai metrik evaluasi <strong>tidak akan ditampilkan</strong> sampai eksperimen backend benar-benar dijalankan.
          Angka Precision@10 = 0.53 yang disebutkan adalah hasil referensi dari <em>Fitria dkk. (2024)</em>, bukan hasil sistem ini.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium transition ${
                activeTab === tab.id
                  ? "border-brand-500 text-brand-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon size={13} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>{tabContent[activeTab]}</div>
    </div>
  );
}
