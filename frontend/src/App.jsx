import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './routes/ProtectedRoute';
import CallModal from './components/common/CallModal';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import ClientLayout from './layouts/ClientLayout';
import FreelancerLayout from './layouts/FreelancerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ExploreServicesPage from './pages/public/ExploreServicesPage';
import FindFreelancersPage from './pages/public/FindFreelancersPage';
import ServiceDetailPage from './pages/public/ServiceDetailPage';
import FreelancerDetailPage from './pages/public/FreelancerDetailPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';

// Client Dashboard Pages
import ClientDashboardOverview from './pages/client/ClientDashboardOverview';
import ClientProfile from './pages/client/ClientProfile';
import ClientProjectRequests from './pages/client/ClientProjectRequests';
import ClientActiveProjects from './pages/client/ClientActiveProjects';
import ClientCompletedProjects from './pages/client/ClientCompletedProjects';
import ClientMessages from './pages/client/ClientMessages';
import ClientNotifications from './pages/client/ClientNotifications';
import ClientReviews from './pages/client/ClientReviews';
import ClientSettings from './pages/client/ClientSettings';

// Freelancer Dashboard Pages
import FreelancerDashboardOverview from './pages/freelancer/FreelancerDashboardOverview';
import FreelancerProfilePage from './pages/freelancer/FreelancerProfilePage';
import FreelancerServicesPage from './pages/freelancer/FreelancerServicesPage';
import FreelancerAddServicePage from './pages/freelancer/FreelancerAddServicePage';
import FreelancerEditServicePage from './pages/freelancer/FreelancerEditServicePage';
import FreelancerPortfolioPage from './pages/freelancer/FreelancerPortfolioPage';
import FreelancerRequestsPage from './pages/freelancer/FreelancerRequestsPage';
import FreelancerActiveProjectsPage from './pages/freelancer/FreelancerActiveProjectsPage';
import FreelancerCompletedProjectsPage from './pages/freelancer/FreelancerCompletedProjectsPage';
import FreelancerMessagesPage from './pages/freelancer/FreelancerMessagesPage';
import FreelancerNotificationsPage from './pages/freelancer/FreelancerNotificationsPage';
import FreelancerReviewsPage from './pages/freelancer/FreelancerReviewsPage';
import FreelancerSettingsPage from './pages/freelancer/FreelancerSettingsPage';

// Admin Dashboard Pages
import AdminDashboardOverview from './pages/admin/AdminDashboardOverview';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminFreelancersPage from './pages/admin/AdminFreelancersPage';
import AdminClientsPage from './pages/admin/AdminClientsPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminProjectsPage from './pages/admin/AdminProjectsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <span className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-2">404 Error</span>
    <h1 className="text-3xl font-extrabold text-slate-900">Page Not Found</h1>
    <p className="text-sm text-slate-500 mt-2 max-w-md">
      The page you are looking for does not exist or may have been moved.
    </p>
    <Link
      to="/"
      className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
    >
      Return to SkillBridge Home
    </Link>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <CallModal />
        <Router>
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ExploreServicesPage />} />
              <Route path="/services/:id" element={<ServiceDetailPage />} />
              <Route path="/freelancers" element={<FindFreelancersPage />} />
              <Route path="/freelancers/:id" element={<FreelancerDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Client Protected Dashboard Routes */}
            <Route
              path="/client"
              element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ClientLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ClientDashboardOverview />} />
              <Route path="profile" element={<ClientProfile />} />
              <Route path="requests" element={<ClientProjectRequests />} />
              <Route path="projects/active" element={<ClientActiveProjects />} />
              <Route path="projects/completed" element={<ClientCompletedProjects />} />
              <Route path="messages" element={<ClientMessages />} />
              <Route path="notifications" element={<ClientNotifications />} />
              <Route path="reviews" element={<ClientReviews />} />
              <Route path="settings" element={<ClientSettings />} />
            </Route>

            {/* Freelancer Protected Dashboard Routes */}
            <Route
              path="/freelancer"
              element={
                <ProtectedRoute allowedRoles={['freelancer']}>
                  <FreelancerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<FreelancerDashboardOverview />} />
              <Route path="profile" element={<FreelancerProfilePage />} />
              <Route path="services" element={<FreelancerServicesPage />} />
              <Route path="services/add" element={<FreelancerAddServicePage />} />
              <Route path="services/edit/:id" element={<FreelancerEditServicePage />} />
              <Route path="portfolio" element={<FreelancerPortfolioPage />} />
              <Route path="requests" element={<FreelancerRequestsPage />} />
              <Route path="projects/active" element={<FreelancerActiveProjectsPage />} />
              <Route path="projects/completed" element={<FreelancerCompletedProjectsPage />} />
              <Route path="messages" element={<FreelancerMessagesPage />} />
              <Route path="notifications" element={<FreelancerNotificationsPage />} />
              <Route path="reviews" element={<FreelancerReviewsPage />} />
              <Route path="settings" element={<FreelancerSettingsPage />} />
            </Route>

            {/* Administrator Protected Dashboard Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardOverview />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="freelancers" element={<AdminFreelancersPage />} />
              <Route path="clients" element={<AdminClientsPage />} />
              <Route path="services" element={<AdminServicesPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="projects" element={<AdminProjectsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="profile" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
