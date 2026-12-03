
import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import ProtectedRoute from "./components/common/ProtectedRoute";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyPhone from "./pages/auth/VerifyPhone";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import WorkerDashboard from "./pages/worker/WorkerDashboard";
import FindJobs from "./pages/worker/FindJobs";
import WorkerProfilePage from "./pages/worker/WorkerProfilePage";
import MyApplications from "./pages/worker/MyApplications";
import SavedJobs from "./pages/worker/SavedJobs";
import WorkerReviewsPage from "./pages/worker/WorkerReviewsPage";
import WorkerReportsPage from "./pages/worker/WorkerReportsPage";
import WorkerTrustPage from "./pages/worker/WorkerTrustPage";
import WorkerSettings from "./pages/worker/WorkerSettings";
import WorkHistory from "./pages/worker/WorkHistory";
import WorkerJobDetailsPage from "./pages/worker/JobDetailsPage";
import CompanyDetails from "./pages/worker/CompanyDetails";

import EmployerDashboard from "./pages/employer/EmployerDashboard";
import EmployerProfilePage from "./pages/employer/EmployerProfilePage";
import PostJob from "./pages/employer/PostJob";
import ManageJobs from "./pages/employer/ManageJobs";
import JobApplicants from "./pages/employer/JobApplicants";
import ApplicantDetails from "./pages/employer/ApplicantDetails";
import EmployerTrustPage from "./pages/employer/EmployerTrustPage";
import EmployerReviewsPage from "./pages/employer/EmployerReviewsPage";
import EmployerReports from "./pages/employer/EmployerReports";
import EmployerSettings from "./pages/employer/EmployerSettings";
import WorkplacePage from "./pages/employer/WorkplacePage";
import AiCenter from "./pages/ai/AiCenter";
import JobRecommendations from "./pages/ai/JobRecommendations";
import ResumeAnalysis from "./pages/ai/ResumeAnalysis";
import SkillRecommendations from "./pages/ai/SkillRecommendations";
// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageCompanies from "./pages/admin/ManageCompanies";
import ManageJobsAdmin from "./pages/admin/ManageJobsAdmin";
import ManageReports from "./pages/admin/ManageReports";
import ManageReviews from "./pages/admin/ManageReviews";
import VerificationRequests from "./pages/admin/VerificationRequests";
function ProtectedLayout() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-phone" element={<VerifyPhone />} />
      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />
      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      {/* Protected pages */}
      {/* Admin pages */}
<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route element={<ProtectedLayout />}>
    <Route path="/admin/dashboard" element={<AdminDashboard />} />
    <Route path="/admin/users" element={<ManageUsers />} />
    <Route path="/admin/companies" element={<ManageCompanies />} />
    <Route path="/admin/jobs" element={<ManageJobsAdmin />} />
    <Route path="/admin/reports" element={<ManageReports />} />
    <Route path="/admin/reviews" element={<ManageReviews />} />
    <Route path="/admin/verifications" element={<VerificationRequests />} />
  </Route>
</Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          {/* Worker pages */}
          <Route
            path="/seeker/dashboard"
            element={<WorkerDashboard />}
          />
          <Route
            path="/seeker/find-jobs"
            element={<FindJobs />}
          />
          <Route
            path="/seeker/profile"
            element={<WorkerProfilePage />}
          />
          <Route
            path="/seeker/applications"
            element={<MyApplications />}
          />
          <Route
            path="/seeker/saved-jobs"
            element={<SavedJobs />}
          />
          <Route
            path="/seeker/reviews"
            element={<WorkerReviewsPage />}
          />
          <Route
            path="/seeker/trust"
            element={<WorkerTrustPage />}
          />
          <Route
            path="/seeker/reports"
            element={<WorkerReportsPage />}
          />
          <Route
            path="/seeker/settings"
            element={<WorkerSettings />}
          />
          <Route
            path="/seeker/work-history"
            element={<WorkHistory />}
          />
          <Route
            path="/seeker/job-details"
            element={<WorkerJobDetailsPage />}
          />
          <Route
            path="/seeker/company-details"
            element={<CompanyDetails />}
          />
          {/* AI Center pages */}
<Route path="/ai" element={<AiCenter />} />
<Route
  path="/ai/job-recommendations"
  element={<JobRecommendations />}
/>
<Route
  path="/ai/resume-analysis"
  element={<ResumeAnalysis />}
/>
<Route
  path="/ai/skill-recommendations"
  element={<SkillRecommendations />}
/>

          {/* Employer pages */}
          <Route
            path="/employer/dashboard"
            element={<EmployerDashboard />}
          />
          <Route
            path="/employer/profile"
            element={<EmployerProfilePage />}
          />
          <Route
            path="/employer/post-job"
            element={<PostJob />}
          />
          <Route
            path="/employer/manage-jobs"
            element={<ManageJobs />}
          />
          <Route
            path="/employer/applicants"
            element={<JobApplicants />}
          />
          <Route
            path="/employer/applicant-details"
            element={<ApplicantDetails />}
          />
          <Route
            path="/employer/trust"
            element={<EmployerTrustPage />}
          />
          <Route
            path="/employer/reviews"
            element={<EmployerReviewsPage />}
          />
          <Route
            path="/employer/reports"
            element={<EmployerReports />}
          />
          <Route
            path="/employer/settings"
            element={<EmployerSettings />}
          />
          <Route
            path="/employer/workplace"
            element={<WorkplacePage />}
          />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;
