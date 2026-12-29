/**
 * Mock skill profile for the demo candidate.
 * Skill confidence values are illustrative tags (High / Moderate / Mentioned),
 * not quantitative proficiency scores calculated by the algorithm.
 */
export const mockCandidateProfile = {
  name: "Bagus",
  currentRole: "Web Developer",
  location: "Malang, Jawa Timur",
  education: "S1 Teknik Informatika",
  profileCompletion: 85,
  summary:
    "Informatics Engineering graduate with 2+ years of experience in web development. Passionate about building scalable backend systems and exploring full-stack technologies.",
};

export const domainSkills = [
  { name: "JavaScript",  confidence: "High",     category: "domain" },
  { name: "Node.js",     confidence: "High",     category: "domain" },
  { name: "MySQL",       confidence: "Moderate", category: "domain" },
  { name: "React",       confidence: "Moderate", category: "domain" },
  { name: "REST API",    confidence: "High",     category: "domain" },
  { name: "Git",         confidence: "High",     category: "domain" },
  { name: "PHP",         confidence: "Moderate", category: "domain" },
  { name: "SQL",         confidence: "Moderate", category: "domain" },
];

export const transferableSkills = [
  { name: "Problem Solving", category: "transferable" },
  { name: "Communication",   category: "transferable" },
  { name: "Teamwork",        category: "transferable" },
  { name: "Adaptability",    category: "transferable" },
];

export const confidenceNote =
  "Confidence labels (High / Moderate / Mentioned) indicate how prominently each skill appears in your submitted profile — not an objectively measured proficiency level.";

export const industryDistribution = [
  { industry: "IT",          count: 18 },
  { industry: "Finance",     count: 3  },
  { industry: "Marketing",   count: 2  },
  { industry: "HR/Admin",    count: 1  },
];

export const skillCategories = [
  { subject: "Backend",   score: 80 },
  { subject: "Frontend",  score: 60 },
  { subject: "Database",  score: 65 },
  { subject: "DevOps",    score: 25 },
  { subject: "Data",      score: 30 },
];
