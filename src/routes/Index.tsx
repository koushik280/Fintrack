import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

// --- Eager imports (small / always needed) ---
import Layout from "../layout/Layout";
import AdminLayout from "../layout/AdminLayout";
import Spinner from "../components/Spinner";
import ProtectedRoute from "../components/ProtectedRoute";
//import PublicRoute from "../components/PublicRoute";

// Public pages (eager)
import LandingPage from "../pages/LandingPage";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassWord from "../pages/ResetPassWord";
import Pricing from "../pages/Pricing";
import MockPayment from "../pages/MockPayment";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import TermsOfService from "../pages/TermsOfService";

// --- Lazy imports (heavy pages, loaded on demand) ---

// User pages
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Cards = lazy(() => import("../pages/Cards"));
const Transactions = lazy(() => import("../pages/Transactions"));
const Budgets = lazy(() => import("../pages/Budgets"));
const Reports = lazy(() => import("../pages/Reports"));
const Settings = lazy(() => import("../pages/Settings"));

// Admin pages
const AdminDashboard = lazy(() => import("../pages/admin/DashBoard"));
const AdminUsers = lazy(() => import("../pages/admin/Users"));
const AdminTransactions = lazy(() => import("../pages/admin/Transactions"));
const AdminAnalytics = lazy(() => import("../pages/admin/Analytics"));
const AdminAuditLogs = lazy(() => import("../pages/admin/AuditLogs"));
const SystemCategories = lazy(() => import("../pages/admin/SystemCategories"));
const UserCategories = lazy(() => import("../pages/admin/UserCategories"));
const CategoryAnalytics = lazy(
  () => import("../pages/admin/CategoryAnalytics"),
);
const ContentManagement = lazy(
  () => import("../pages/admin/ContentManagement"),
);

const router = createBrowserRouter([
  // --- Public routes (no lazy needed) ---
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassWord />,
  },
  {
    path: "/pricing",
    element: <Pricing />,
  },
  {
    path: "/payment/mock",
    element: <MockPayment />,
  },
  {
    path: "/privacy",
    element: <PrivacyPolicy />,
  },
  {
    path: "/terms",
    element: <TermsOfService />,
  },

  // --- Protected user routes (lazy loaded) ---
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Spinner />}>
            <Dashboard />
          </Suspense>
        ),
      },
      {
        path: "cards",
        element: (
          <Suspense fallback={<Spinner />}>
            <Cards />
          </Suspense>
        ),
      },
      {
        path: "transactions",
        element: (
          <Suspense fallback={<Spinner />}>
            <Transactions />
          </Suspense>
        ),
      },
      {
        path: "budgets",
        element: (
          <Suspense fallback={<Spinner />}>
            <Budgets />
          </Suspense>
        ),
      },
      {
        path: "reports",
        element: (
          <Suspense fallback={<Spinner />}>
            <Reports />
          </Suspense>
        ),
      },
      {
        path: "settings",
        element: (
          <Suspense fallback={<Spinner />}>
            <Settings />
          </Suspense>
        ),
      },
    ],
  },

  // --- Protected admin routes (lazy loaded) ---
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminDashboard />
          </Suspense>
        ),
      },
      {
        path: "users",
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminUsers />
          </Suspense>
        ),
      },
      {
        path: "transactions",
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminTransactions />
          </Suspense>
        ),
      },
      {
        path: "analytics",
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminAnalytics />
          </Suspense>
        ),
      },
      {
        path: "audit-logs",
        element: (
          <Suspense fallback={<Spinner />}>
            <AdminAuditLogs />
          </Suspense>
        ),
      },
      {
        path: "system-categories",
        element: (
          <Suspense fallback={<Spinner />}>
            <SystemCategories />
          </Suspense>
        ),
      },
      {
        path: "user-categories",
        element: (
          <Suspense fallback={<Spinner />}>
            <UserCategories />
          </Suspense>
        ),
      },
      {
        path: "analytics/categories",
        element: (
          <Suspense fallback={<Spinner />}>
            <CategoryAnalytics />
          </Suspense>
        ),
      },
      {
        path: "content",
        element: (
          <Suspense fallback={<Spinner />}>
            <ContentManagement />
          </Suspense>
        ),
      },
    ],
  },
]);

export default router;
