import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import FindParking from './pages/FindParking.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Profile from './pages/Profile.jsx';
import AdminDashboard from './pages/Admin/AdminDashboard.jsx';
import AdminBookings from './pages/Admin/AdminBookings.jsx';
import AdminSlots from './pages/Admin/AdminSlots.jsx';

// Public pages (/ , /login, /register) render without the app shell.
// Authenticated pages get the Navbar shell.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['driver']}>
            <Shell>
              <Dashboard />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/find-parking"
        element={
          <ProtectedRoute allowedRoles={['driver']}>
            <Shell>
              <FindParking />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute allowedRoles={['driver']}>
            <Shell>
              <MyBookings />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Shell>
              <Profile />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Shell>
              <AdminDashboard />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/bookings"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Shell>
              <AdminBookings />
            </Shell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/slots"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Shell>
              <AdminSlots />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function Shell({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function NotFound() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  if (!isAuthenticated && location.pathname !== '/') {
    return <Navigate to="/" replace />;
  }
  return (
    <main className="container page">
      <div className="state-box glass">
        <h3>Page not found</h3>
        <p>The page you are looking for does not exist.</p>
        <a
          className="btn btn-primary btn-sm"
          href={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/'}
        >
          Go home
        </a>
      </div>
    </main>
  );
}
