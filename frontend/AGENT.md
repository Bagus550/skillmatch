# SKILLMATCH — COMPLETE PRODUCT DESIGN & FRONTEND DEVELOPMENT SPECIFICATION

## 1. ROLE & OBJECTIVE

You are a Senior Frontend Engineer, UI/UX Designer, and Product Architect.

Your task is to design, develop, and continuously improve a professional web application named **SkillMatch**.

SkillMatch is a Cross-Industry Job Recommendation System based on Two-Sided Semantic Skill-Gap Matching.

This application is developed as part of an academic research project, but its design and user experience must reflect a realistic, production-quality software product.

Do not treat this project as a generic student dashboard or a simple CRUD application.

The application must communicate three primary values:

1. Accurate and relevant job recommendations.
2. Transparent explanations of candidate-job compatibility.
3. Privacy-conscious processing of candidate information.

The frontend must serve both as a usable job recommendation platform and as an interface for demonstrating the proposed research methodology.

---

# 2. RESEARCH BACKGROUND

## 2.1 Research Problem

Online job platforms provide a large number of employment opportunities, often resulting in information overload and mismatches between job seekers' competencies and industry requirements.

Previous studies have explored content-based filtering and hybrid recommendation approaches.

A relevant reference is:

Fitria et al. (2024), research on job recommendation systems using Content-Based Filtering, TF-IDF, and Cosine Similarity.

The proposed research identifies several limitations in previous approaches:

1. Forced English translation can introduce mixed-language artifacts.
2. Aggressive text cleaning can damage technical terms such as Node.js, C++, and PHP 8.3.
3. Combining all attributes without differentiated weighting can create overlapping recommendations across different job domains.
4. Limited industry coverage and evaluation using a single precision metric make performance assessment incomplete.
5. Direct use of personal candidate profiles creates privacy concerns.
6. Recommendations without explanations make it difficult for users to understand why a job is considered relevant.

## 2.2 Proposed Solution

SkillMatch introduces a Two-Sided Semantic Skill-Gap Matching approach.

The system must support:

- Direct processing of Indonesian and English text without mandatory translation.
- Multilingual semantic embeddings.
- Separation of Domain Skills and Transferable Skills.
- Differentiated weighting of skill categories.
- Two-sided matching between candidates and job requirements.
- Matched skills identification.
- Missing skills identification.
- Skill-gap analysis.
- Upskilling recommendations.
- Stateless candidate profile processing.
- Quantitative evaluation against a TF-IDF baseline.

The frontend must visually communicate these research contributions.

Do not misrepresent the proposed algorithm or invent experimental results.

---

# 3. PRODUCT IDENTITY

## Product Name

SkillMatch

## Product Description

Cross-Industry Job Recommendation System

## Brand Positioning

SkillMatch is an intelligent career-matching platform that helps job seekers discover relevant opportunities based on their actual competencies, while helping companies identify candidates based on job requirements.

## Design Personality

- Professional.
- Minimalist.
- Modern.
- Trustworthy.
- Analytical.
- Accessible.
- Technology-oriented.

Avoid excessive decoration, unnecessary gradients, oversized illustrations, and generic AI-generated dashboard aesthetics.

The interface should feel like a mature SaaS product.

---

# 4. TECHNOLOGY STACK

Use the following technologies:

### Frontend

- React.
- JavaScript (not TypeScript unless explicitly requested).
- Vite.
- Tailwind CSS 3.
- React Router DOM.
- Lucide React.
- Recharts when data visualization is necessary.

### Architecture

Use component-based architecture.

Separate:

- Pages.
- Reusable UI components.
- Layout components.
- Mock data.
- Utility functions.
- Application configuration.

Recommended directory structure:

```text
src/
├── assets/
├── components/
│   ├── common/
│   ├── layout/
│   ├── dashboard/
│   ├── jobs/
│   ├── skills/
│   └── charts/
├── layouts/
├── pages/
│   ├── LandingPage.jsx
│   ├── DashboardPage.jsx
│   ├── ProfilePage.jsx
│   ├── RecommendationPage.jsx
│   ├── JobDetailPage.jsx
│   ├── SkillAnalysisPage.jsx
│   ├── CompanyDashboardPage.jsx
│   ├── CandidateSearchPage.jsx
│   └── ResearchPage.jsx
├── data/
│   ├── mockJobs.js
│   ├── mockCandidates.js
│   └── mockSkills.js
├── hooks/
├── utils/
├── App.jsx
├── main.jsx
└── index.css
```

This structure is a recommendation, not a reason to unnecessarily restructure existing working code.

---

# 5. DESIGN SYSTEM

## 5.1 Color Palette

Use a consistent visual identity.

| Purpose | Color |
|---|---|
| Primary Navy | #172B4D |
| Primary Blue | #3867D6 |
| Secondary Blue | #2854BD |
| Background | #F8FAFC |
| Surface | #FFFFFF |
| Border | #E2E8F0 |
| Main Text | #172033 |
| Secondary Text | #64748B |
| Success | #16A37A |
| Warning | #D99A26 |
| Danger | #DC2626 |

Do not introduce random colors outside the design system without a clear reason.

## 5.2 Typography

Use Inter.

Typography hierarchy:

- Page title: 24–32px.
- Section title: 16–20px.
- Card title: 14–16px.
- Body: 13–14px.
- Supporting text: 11–12px.

Avoid oversized typography.

## 5.3 Layout

Use a responsive dashboard layout:

- Fixed sidebar on desktop.
- Collapsible sidebar on mobile.
- Top navigation/header.
- Main content area.
- Consistent spacing.
- Clear visual hierarchy.

Sidebar width should generally be around 240–260px.

Navigation labels must not wrap unnecessarily.

Icons must not shrink when text is displayed.

Use consistent alignment, padding, and border radius.

## 5.4 Interaction

All visible interactive elements must have meaningful behavior.

Examples:

- Navigation opens the corresponding page.
- Search filters available data.
- Filters actually change displayed results.
- Sorting changes the result order.
- Bookmark buttons toggle their state.
- Forms validate input.
- Upload controls respond to user actions.
- Buttons must not be decorative or misleading.

Do not create buttons that suggest functionality that does not exist.

If a feature is not implemented, clearly communicate its availability status.

---

# 6. APPLICATION STRUCTURE

The application has two primary user modes:

1. Job Seeker Mode.
2. Company Mode.

It also includes a Research & Evaluation section for academic demonstration.

## 6.1 Landing Page

Create a professional public landing page.

Required sections:

### Hero

Main headline:

"Find the Right Job. Grow Your Potential."

Supporting text:

"Discover career opportunities that match your competencies, understand your skill gaps, and identify what you need to learn next."

Primary CTA:

"Find My Opportunities"

Secondary CTA:

"Explore How It Works"

### How It Works

Explain the matching process:

1. Upload or enter candidate information.
2. Extract and identify relevant competencies.
3. Compare competencies with job requirements.
4. Generate ranked recommendations.
5. Explain matched skills and skill gaps.

### Features

Showcase:

- Semantic Skill Matching.
- Cross-Industry Recommendations.
- Explainable Recommendations.
- Skill Gap Analysis.
- Privacy-First Processing.

### Privacy Section

Explain that CV information is processed temporarily and is not intended to be permanently stored.

### Footer

Include product identity, research information, navigation, and privacy information.

---

# 7. JOB SEEKER MODE

This is the primary user experience and should receive the highest implementation priority.

## 7.1 Job Seeker Dashboard

Display:

- Personalized welcome section.
- Number of available recommendations.
- Number of identified skills.
- Profile completeness.
- Competency overview.
- Recommended jobs.
- Skill development suggestions.

Use meaningful visualizations where appropriate.

Do not present arbitrary statistics as real experimental results.

## 7.2 Candidate Profile

Provide two profile input methods:

### Method A: Upload CV

Support PDF input.

The interface should communicate:

- Accepted file format.
- Maximum file size.
- Processing status.
- Extraction status.
- Confirmation before processing.

### Method B: Manual Input

Fields:

- Education.
- Work experience.
- Current or previous role.
- Professional summary.
- Domain skills.
- Transferable skills.
- Optional target industry.

The user must be able to review and correct extracted information before recommendation generation.

Do not force users to provide unnecessary personal information.

## 7.3 Job Recommendations

Display ranked job recommendation cards.

Each card should include:

- Job title.
- Company name.
- Location.
- Employment type.
- Job level when available.
- Salary when available.
- Matching score.
- Relevant skill preview.
- View details action.
- Bookmark action.

Support:

- Search.
- Industry filter.
- Location filter.
- Job level filter.
- Sorting by matching score.
- Sorting by relevance or other available fields.

The matching score must be explicitly described as a model-based compatibility score, not the probability of getting hired.

## 7.4 Job Detail

Provide detailed job information.

Required sections:

### Job Information

- Job title.
- Company.
- Description.
- Responsibilities.
- Requirements.
- Location.
- Employment type.
- Salary when available.

### Matching Overview

Display:

- Overall compatibility score.
- Domain skill matching.
- Transferable skill matching.

### Matched Skills

Show skills found in both candidate information and job requirements.

### Missing Skills

Show required skills that have not been identified in the candidate profile.

Do not automatically interpret an unmentioned skill as proof that the candidate does not possess it.

Use wording such as:

"Not identified in your submitted profile."

### Upskilling Recommendations

Suggest learning priorities based on missing competencies.

Explain why a particular skill is recommended.

Do not make unsupported claims about employment outcomes.

---

# 8. SKILL ANALYSIS

Create a dedicated Skill Analysis page.

This page should communicate the research contribution of separating domain skills and transferable skills.

## 8.1 Domain Skills

Examples:

- JavaScript.
- Node.js.
- Python.
- PHP.
- MySQL.
- REST API.
- React.
- Docker.

## 8.2 Transferable Skills

Examples:

- Communication.
- Problem Solving.
- Leadership.
- Teamwork.
- Adaptability.
- Critical Thinking.

## 8.3 Skill Gap Visualization

Display:

- Identified skills.
- Matched skills.
- Missing skills.
- Category distribution.
- Learning priorities.

Use charts only when they improve comprehension.

Never invent skill proficiency levels or percentages if the underlying algorithm does not calculate them.

Do not treat semantic similarity as an objectively measured proficiency level.

---

# 9. COMPANY MODE

Company Mode represents the reverse matching direction.

Instead of recommending jobs to candidates, the system recommends candidates to job requirements.

This is an important part of the proposed two-sided matching concept.

## 9.1 Company Dashboard

Display:

- Number of simulated job requirements.
- Candidate matching statistics.
- Competency overview.
- Recommended candidates.
- Recent matching activity.

Use synthetic data for demonstrations.

Clearly label the environment as a research simulation when using synthetic candidates.

## 9.2 Job Requirement Input

Fields:

- Job title.
- Job description.
- Industry cluster.
- Required domain skills.
- Required transferable skills.
- Minimum experience.
- Education requirements.
- Optional location.

## 9.3 Candidate Recommendations

Each candidate card should show:

- Synthetic candidate identifier.
- Career profile summary.
- Industry cluster.
- Relevant experience.
- Matched skills.
- Missing skills.
- Compatibility score.

Do not create realistic personal identities that could be confused with real job applicants.

Use identifiers such as:

CAND-IT-001.

Clearly distinguish simulated candidates from real people.

---

# 10. RESEARCH & EVALUATION

Create a dedicated research section.

This is not a marketing dashboard.

It is an academic demonstration interface that explains the proposed methodology and experimental results.

## 10.1 Dataset Overview

Display information about:

- Job dataset.
- Synthetic candidate dataset.
- Skill taxonomy.
- Relevance judgments.

The research dataset includes five industry clusters:

1. IT.
2. Finance.
3. Marketing.
4. HR/Admin.
5. Operational/Technical.

Show dataset counts only after they have been verified from the actual files.

## 10.2 Algorithm Explanation

Explain the following conceptual pipeline:

1. Text preprocessing.
2. Multilingual semantic embedding.
3. Skill identification.
4. Skill category separation.
5. Weighted semantic matching.
6. Ranking.
7. Skill gap generation.

The frontend should explain the methodology without pretending to execute the algorithm itself.

## 10.3 Baseline Comparison

Compare:

- TF-IDF + Cosine Similarity baseline.
- Proposed Two-Sided Semantic Skill-Gap Matching model.

Required metrics:

- Precision@10.
- Recall@10.
- MRR.
- NDCG@10.

Display actual experimental results only after receiving validated backend results.

Never fabricate metric values.

Do not directly copy the precision result from previous research and present it as the result of the current experiment.

Both approaches must use the same evaluation dataset and ground-truth judgments for a fair comparison.

## 10.4 Ablation Study

Provide a section for evaluating the impact of removing specific model components.

Possible configurations:

- Full proposed model.
- Without domain/transferable weighting.
- Without skill-gap component.
- Without multilingual semantic representation.

Only show configurations that are actually implemented and experimentally evaluated.

---

# 11. DATASET CONSIDERATIONS

The application is based on research datasets.

Expected files:

- jobs.csv
- synthetic_candidates.csv
- skills_taxonomy.csv
- relevance_judgments.csv

The frontend must use a consistent data structure.

For jobs, possible attributes include:

- job_id.
- job_title.
- company.
- job_department.
- job_location.
- job_level.
- base_salary.
- job_description.
- job_url.

For skills taxonomy:

- skill_name.
- category.
- industry_cluster.
- aliases.

For synthetic candidates:

- candidate_id.
- industry_cluster.
- education.
- experience.
- skills.
- profile_summary.

Do not assume that every dataset column exists.

Inspect the actual dataset schema before implementing data-dependent components.

Do not silently rename or discard fields.

Do not create fake relationships between datasets.

---

# 12. PRIVACY REQUIREMENTS

Privacy is a fundamental research requirement, not an optional visual feature.

The application must follow these principles:

1. Candidate CVs are processed temporarily.
2. Personal information is not permanently stored.
3. Candidate profiles are not retained after the processing session.
4. Uploaded files are not exposed through public URLs.
5. Sensitive information must not appear in application logs.
6. Temporary files must be deleted after processing.
7. Synthetic profiles must remain clearly distinguishable from real users.
8. The frontend must clearly explain what information is processed.

Do not claim the application is fully stateless merely because the frontend does not use local storage.

Backend processing, logs, caches, and temporary file handling must also be considered.

Avoid persistent browser storage for CV content or extracted personal information.

Do not introduce unnecessary analytics or tracking scripts.

---

# 13. FRONTEND DEVELOPMENT CONSTRAINTS

These restrictions are mandatory.

## 13.1 Scope

The current development phase focuses on frontend implementation.

Do not independently build or replace the backend.

Do not implement the actual embedding model, recommendation engine, or ranking algorithm inside React.

Prepare clean interfaces for future API integration.

## 13.2 Mock Data

Mock data is allowed during frontend development.

However:

- Keep mock data in separate files.
- Use consistent schemas.
- Label simulated information appropriately.
- Do not mix mock results with actual research results.
- Do not claim mock scores are experimentally validated.
- Do not hardcode experimental conclusions.

## 13.3 Existing Project Preservation

Before modifying the project:

1. Inspect the existing directory.
2. Read package.json.
3. Inspect current components and dependencies.
4. Identify working functionality.
5. Preserve existing working features unless there is a justified reason to change them.

Do not overwrite the entire project unnecessarily.

Do not remove dependencies without checking their usage.

Avoid unnecessary package installation.

Do not introduce breaking changes without explaining them.

## 13.4 Code Quality

- Use reusable components.
- Avoid oversized components.
- Avoid duplicated styling.
- Use semantic HTML.
- Use accessible controls.
- Maintain consistent naming.
- Avoid unnecessary abstraction.
- Avoid unused imports.
- Avoid console errors and React warnings.
- Keep the project easy to maintain.

## 13.5 Responsive Design

Support:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

The desktop experience is the primary design target, but mobile navigation and content must remain usable.

Prevent horizontal overflow.

Sidebar navigation must remain readable.

Long labels must not break layout unexpectedly.

## 13.6 Visual Restrictions

Avoid:

- Excessive gradients.
- Excessive animations.
- Excessive shadows.
- Oversized cards.
- Random colors.
- Unnecessary decorative icons.
- Excessive rounded containers.
- Repeated generic dashboard cards.
- Inconsistent spacing.
- Unnecessary empty space.
- Fake AI chatbots.
- Features unrelated to the research objectives.

Prefer restrained and purposeful visual design.

---

# 14. IMPLEMENTATION PRIORITY

Implement the application in the following order.

### Phase 1 — Foundation

- Project architecture.
- Design system.
- Routing.
- Responsive dashboard layout.
- Sidebar.
- Header.
- Reusable UI components.

### Phase 2 — Job Seeker

- Dashboard.
- Candidate profile.
- CV upload interface.
- Job recommendations.
- Job detail.
- Skill analysis.

### Phase 3 — Company

- Company dashboard.
- Job requirement input.
- Synthetic candidate recommendations.
- Candidate detail and skill analysis.

### Phase 4 — Research

- Dataset overview.
- Methodology explanation.
- Baseline comparison.
- Evaluation metrics.
- Ablation study.

### Phase 5 — Integration Preparation

- API service structure.
- Request and response schemas.
- Loading states.
- Error states.
- Empty states.
- Backend integration readiness.

Do not skip foundational work just to make more pages quickly.

---

# 15. EXPECTED USER EXPERIENCE

The application should communicate a clear user journey.

## Job Seeker Journey

Landing Page
→ Job Seeker Dashboard
→ Upload CV or Manual Profile Input
→ Review Extracted Skills
→ Generate Recommendations
→ View Ranked Jobs
→ Open Job Details
→ Understand Matched and Missing Skills
→ Explore Upskilling Priorities

## Company Journey

Landing Page
→ Company Mode
→ Enter Job Requirements
→ Generate Candidate Recommendations
→ Review Candidate Ranking
→ Understand Candidate Skill Compatibility

## Research Journey

Research Dashboard
→ Dataset Overview
→ Methodology
→ Model Comparison
→ Evaluation Metrics
→ Ablation Study

---

# 16. FINAL QUALITY REQUIREMENTS

Before declaring the frontend complete, verify:

- All main routes work.
- All navigation links work.
- No broken imports.
- No missing dependencies.
- No console errors.
- No horizontal overflow.
- Mobile navigation works.
- Forms have appropriate validation.
- Buttons perform their advertised actions.
- Mock data is clearly separated.
- No fabricated research results.
- All pages share a consistent design system.
- The application can run using npm run dev.
- The application passes npm run build.

If a requirement cannot be completed, explicitly report it rather than pretending it works.

---

# 17. AGENT WORKING INSTRUCTIONS

Work as an iterative product development agent.

Do not attempt to rewrite the entire application in one uncontrolled operation.

For every development iteration:

1. Inspect the existing implementation.
2. Identify the specific improvement needed.
3. Explain the intended changes briefly.
4. Implement the changes.
5. Test the affected functionality.
6. Check for regressions.
7. Report modified, added, and deleted files.
8. Report anything that remains incomplete.

Do not make arbitrary product decisions that conflict with the research methodology.

If a technical decision could change the scientific meaning of the recommendation model, ask for clarification instead of guessing.

Prioritize functionality, consistency, maintainability, research integrity, and privacy over visual complexity.

## FINAL PRODUCT VISION

SkillMatch must look and behave like a credible career technology platform.

It should not feel like a generic university assignment.

The application must be understandable to ordinary job seekers while providing sufficient methodological transparency for academic evaluation.

The ultimate objective is to create a frontend that can evolve from a research prototype into a practical, privacy-conscious cross-industry career recommendation product.

**Build a useful product. Preserve scientific integrity. Make every recommendation understandable.**