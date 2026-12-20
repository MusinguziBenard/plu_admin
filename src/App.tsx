// src/App.tsx
// Routing notes:
//  - every admin page is a child of <ProtectedRoute> + <Layout>, so navigating never remounts the shell
//  - unknown URLs hit the "*" route (404 page) instead of rendering blank
//  - deep links / refreshes need the host to serve index.html for any path (see vercel.json + public/_redirects)
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import Dashboard from './components/Dashboard';
import AdsPage from './pages/AdsPage';
import UsersPage from './pages/UsersPage';
import ReportsPage from './pages/ReportsPage';
import EventsPage from './pages/EventsPage';
import BroadcastPage from './pages/BroadcastPage';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/posts" element={<Dashboard />} />
            <Route path="/ads" element={<AdsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/broadcast" element={<BroadcastPage />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
