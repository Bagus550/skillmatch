/**
 * Synthetic candidate profiles for Company Mode (Job-to-Candidate matching).
 * These are entirely fictional research simulation profiles.
 * They are NOT real people and must NOT be presented as real job seekers.
 * Scores are illustrative — not experimentally validated results.
 */
export const mockCandidates = [
  {
    id: "CAND-IT-001",
    industryCluster: "IT",
    currentRole: "Backend Developer",
    location: "Jakarta Selatan",
    education: "S1 Ilmu Komputer, Universitas Indonesia",
    experienceYears: 3,
    summary:
      "Backend engineer with 3 years of experience building RESTful APIs and microservices. Comfortable with Node.js, Python, and PostgreSQL. Prior internship at a fintech startup.",
    domainSkills: ["Node.js", "Python", "PostgreSQL", "REST API", "Docker", "Git", "Express"],
    transferableSkills: ["Problem Solving", "Communication", "Teamwork"],
    matchScore: 94,
    matchedSkills: ["Node.js", "PostgreSQL", "REST API", "Docker", "Git"],
    missingSkills: ["Kubernetes", "Redis"],
    skillGap: ["Kubernetes", "Redis"],
    bookmarked: false,
  },
  {
    id: "CAND-IT-002",
    industryCluster: "IT",
    currentRole: "Fullstack Developer",
    location: "Bandung",
    education: "S1 Teknik Informatika, Institut Teknologi Bandung",
    experienceYears: 4,
    summary:
      "Fullstack developer with React and Node.js background. Shipped features for two SaaS startups. Comfortable contributing to both frontend and backend codebases.",
    domainSkills: ["React", "Node.js", "MySQL", "JavaScript", "REST API", "Git", "Tailwind CSS"],
    transferableSkills: ["Adaptability", "Problem Solving", "Ownership"],
    matchScore: 88,
    matchedSkills: ["React", "Node.js", "MySQL", "REST API", "Git"],
    missingSkills: ["PostgreSQL", "Docker"],
    skillGap: ["PostgreSQL", "Docker"],
    bookmarked: true,
  },
  {
    id: "CAND-IT-003",
    industryCluster: "IT",
    currentRole: "Frontend Engineer",
    location: "Surabaya",
    education: "S1 Teknik Informatika, Universitas Airlangga",
    experienceYears: 2,
    summary:
      "Frontend engineer focused on React and TypeScript. Experience building component libraries and integrating third-party APIs. Strong eye for detail and accessibility.",
    domainSkills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Git", "Figma"],
    transferableSkills: ["Attention to Detail", "Collaboration", "Communication"],
    matchScore: 82,
    matchedSkills: ["React", "JavaScript", "Git", "Figma"],
    missingSkills: ["Node.js", "REST API design"],
    skillGap: ["Node.js", "REST API design"],
    bookmarked: false,
  },
  {
    id: "CAND-IT-004",
    industryCluster: "IT",
    currentRole: "Mobile Developer (Android)",
    location: "Jakarta Pusat",
    education: "S1 Sistem Informasi, Binus University",
    experienceYears: 3,
    summary:
      "Android developer with 3 years of native development using Kotlin. Built consumer-facing apps with Jetpack Compose and familiar with MVVM architecture patterns.",
    domainSkills: ["Kotlin", "Android SDK", "Jetpack Compose", "MVVM", "REST API", "Git"],
    transferableSkills: ["Problem Solving", "Ownership", "Communication"],
    matchScore: 79,
    matchedSkills: ["Kotlin", "Android SDK", "REST API", "Git"],
    missingSkills: ["Jetpack Compose", "MVVM"],
    skillGap: ["MVVM"],
    bookmarked: false,
  },
  {
    id: "CAND-IT-005",
    industryCluster: "IT",
    currentRole: "DevOps Engineer",
    location: "Yogyakarta",
    education: "S1 Teknik Komputer, Universitas Gadjah Mada",
    experienceYears: 5,
    summary:
      "DevOps engineer with AWS and Kubernetes experience. Manages CI/CD pipelines and container orchestration. Background in Linux system administration.",
    domainSkills: ["AWS", "Kubernetes", "Docker", "CI/CD", "Linux", "Terraform", "Git"],
    transferableSkills: ["Problem Solving", "Reliability", "Communication"],
    matchScore: 76,
    matchedSkills: ["Docker", "CI/CD", "Git", "AWS"],
    missingSkills: ["Node.js", "Python"],
    skillGap: ["Node.js"],
    bookmarked: false,
  },
  {
    id: "CAND-IT-006",
    industryCluster: "IT",
    currentRole: "Data Engineer",
    location: "Jakarta Selatan",
    education: "S1 Statistika, Institut Pertanian Bogor",
    experienceYears: 2,
    summary:
      "Data engineer with experience in ETL pipelines, SQL, and Python. Familiar with Apache Spark and BigQuery. Interested in transitioning to backend engineering roles.",
    domainSkills: ["Python", "SQL", "PostgreSQL", "Pandas", "Apache Spark", "BigQuery", "Git"],
    transferableSkills: ["Analytical Thinking", "Problem Solving", "Communication"],
    matchScore: 71,
    matchedSkills: ["Python", "SQL", "PostgreSQL", "Git"],
    missingSkills: ["Node.js", "REST API", "Docker"],
    skillGap: ["Node.js", "REST API", "Docker"],
    bookmarked: false,
  },
  {
    id: "CAND-FIN-001",
    industryCluster: "Finance",
    currentRole: "Data Analyst",
    location: "Jakarta Pusat",
    education: "S1 Akuntansi, Universitas Trisakti",
    experienceYears: 3,
    summary:
      "Data analyst with banking sector experience. Proficient in SQL, Excel, and Tableau. Supports risk and compliance teams with data-driven reports.",
    domainSkills: ["SQL", "Excel", "Tableau", "Power BI", "Python"],
    transferableSkills: ["Analytical Thinking", "Communication", "Presentation"],
    matchScore: 85,
    matchedSkills: ["SQL", "Tableau", "Python"],
    missingSkills: ["Pandas", "Power BI"],
    skillGap: ["Pandas"],
    bookmarked: false,
  },
  {
    id: "CAND-MKT-001",
    industryCluster: "Marketing",
    currentRole: "Digital Marketing Specialist",
    location: "Jakarta Barat",
    education: "S1 Ilmu Komunikasi, Universitas Paramadina",
    experienceYears: 2,
    summary:
      "Digital marketing specialist with hands-on experience in SEO, Google Ads, and social media campaigns. Managed monthly budgets of up to Rp 50 million across multiple channels.",
    domainSkills: ["SEO", "Google Ads", "Google Analytics", "SEM", "Content Marketing", "Meta Ads"],
    transferableSkills: ["Communication", "Creativity", "Analytical Thinking"],
    matchScore: 90,
    matchedSkills: ["SEO", "Google Ads", "Google Analytics", "SEM"],
    missingSkills: ["HubSpot", "Marketing Automation"],
    skillGap: ["HubSpot"],
    bookmarked: false,
  },
];

export const industryClusterOptions = ["All", "IT", "Finance", "Marketing", "HR/Admin", "Operational"];
export const experienceOptions = ["All", "0–1 tahun", "2–3 tahun", "4–5 tahun", "5+ tahun"];

/**
 * Returns candidates filtered by industry cluster and sorted by matchScore descending.
 */
export function filterCandidates({ industryCluster = "All", minScore = 0 } = {}) {
  return mockCandidates
    .filter((c) => {
      const matchCluster = industryCluster === "All" || c.industryCluster === industryCluster;
      const matchScore = c.matchScore >= minScore;
      return matchCluster && matchScore;
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
