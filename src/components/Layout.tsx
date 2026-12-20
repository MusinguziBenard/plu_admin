// src/components/Layout.tsx — shell for every admin page: top bar + nav + <Outlet/>
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authAPI, session } from '../api/api';
import ErrorBoundary from './ErrorBoundary';

const LINKS = [
  { to: '/dashboard', label: 'Posts' },
  { to: '/ads', label: 'Ads (BUBU)' },
  { to: '/users', label: 'Users' },
  { to: '/reports', label: 'Reports' },
  { to: '/events', label: 'Live Events' },
  { to: '/broadcast', label: 'Broadcast' },
];

export default function Layout() {
  const navigate = useNavigate();
  const logout = async () => {
    await authAPI.logout();
    session.clear();
    navigate('/login', { replace: true });
  };

  return (
    <div style={s.container}>
      <div style={s.headerRow}>
        <div style={s.logo}>
          <span style={s.logoText}>PLU</span>
          <span style={s.logoSub}>ADMIN</span>
        </div>
        <button onClick={logout} style={s.logoutBtn}>Logout</button>
      </div>
      <nav style={s.nav}>
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      {/* keyed by pathname so a crash on one page doesn't stick when you navigate away */}
      <PageBoundary />
    </div>
  );
}

function PageBoundary() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname}>
      <Outlet />
    </ErrorBoundary>
  );
}

const s: { [k: string]: React.CSSProperties } = {
  container: { minHeight: '100vh', background: '#fff', color: '#000', padding: 16, fontFamily: 'system-ui, -apple-system, sans-serif', maxWidth: 1200, margin: '0 auto' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #eee', marginBottom: 12 },
  logo: { display: 'flex', alignItems: 'baseline', gap: 6 },
  logoText: { fontSize: 28, fontWeight: 900, color: '#4CAF50' },
  logoSub: { fontSize: 13, color: '#666', fontWeight: 600 },
  logoutBtn: { background: 'transparent', border: '1px solid #ccc', color: '#000', padding: '6px 12px', borderRadius: 8, fontSize: 14, cursor: 'pointer' },
  nav: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 },
  link: { padding: '7px 14px', borderRadius: 20, fontSize: 14, fontWeight: 600, textDecoration: 'none', color: '#333', background: '#f3f3f3' },
  linkActive: { background: '#FFD400', color: '#000' },
};
