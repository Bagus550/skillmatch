import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import JobRecommendationsPage from "./pages/JobRecommendationsPage";
import JobDetailPage from "./pages/JobDetailPage";
import ProfilePage from "./pages/ProfilePage";
import SkillAnalysisPage from "./pages/SkillAnalysisPage";
import CompanyDashboardPage from "./pages/CompanyDashboardPage";
import CandidateDetailPage from "./pages/CandidateDetailPage";
import ResearchPage from "./pages/ResearchPage";
import SettingsPage from "./pages/SettingsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    element: <AppLayout />,
    children: [
      { path: "/dashboard",                           element: <DashboardPage /> },
      { path: "/jobs",                                element: <JobRecommendationsPage /> },
      { path: "/jobs/:id",                            element: <JobDetailPage /> },
      { path: "/profile",                             element: <ProfilePage /> },
      { path: "/skills",                              element: <SkillAnalysisPage /> },
      { path: "/company",                             element: <CompanyDashboardPage /> },
      { path: "/company/candidates/:candidateId",     element: <CandidateDetailPage /> },
      { path: "/research",                            element: <ResearchPage /> },
      { path: "/settings",                            element: <SettingsPage /> },
    ],
  },
  // Catch-all — redirect unknown paths to landing
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
