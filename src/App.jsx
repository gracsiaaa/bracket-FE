import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import SuperAdminRoute from './components/SuperAdminRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ManageTournament from './pages/ManageTournament';
import BracketEditor from './pages/BracketEditor';
import SuperAdmin from './pages/SuperAdmin';
import NotFound from './pages/NotFound';

import TournamentDetail from './TournamentDetail';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/tournaments/:id"
        element={<TournamentDetail />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard/tournaments/:id"
        element={
          <ProtectedRoute>
            <ManageTournament />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard/tournaments/:id/bracket"
        element={
          <ProtectedRoute>
            <BracketEditor />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <SuperAdminRoute>
            <SuperAdmin />
          </SuperAdminRoute>
        }
      />

      <Route
        path="/404"
        element={<NotFound />}
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/404"
            replace
          />
        }
      />
    </Routes>
  );
}