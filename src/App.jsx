import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import './App.css';

const Login = lazy(() => import('./pages/Login/Login'));
const Register = lazy(() => import('./pages/Register/Register'));
const VerifyEmail = lazy(() => import('./pages/AuthFlow/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/AuthFlow/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/AuthFlow/ResetPassword'));

const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Readings = lazy(() => import('./pages/Readings/Readings'));
const AddReading = lazy(() => import('./pages/AddReading/AddReading'));
const EditReading = lazy(() => import('./pages/EditReading/EditReading'));
const Reports = lazy(() => import('./pages/Reports/Reports'));
const Profile = lazy(() => import('./pages/Profile/Profile'));
const Settings = lazy(() => import('./pages/Settings/Settings'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

function RouteGuard({ children, guestOnly = false }) {
  const { user, authLoading } = useApp();

  if (authLoading) {
    return <div className="route-loading">Loading your account...</div>;
  }

  if (guestOnly && user) return <Navigate to="/dashboard" replace />;
  if (!guestOnly && !user) return <Navigate to="/login" replace />;

  return children;
}

function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading">Loading page...</div>}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/login"
          element={<RouteGuard guestOnly><Login /></RouteGuard>}
        />

        <Route
          path="/register"
          element={<RouteGuard guestOnly><Register /></RouteGuard>}
        />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />


        <Route element={<RouteGuard><AppLayout /></RouteGuard>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/readings" element={<Readings />} />
          <Route path="/readings/add" element={<AddReading />} />
          <Route path="/readings/edit/:id" element={<EditReading />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
