// src/components/Layout.tsx — app shell: sidebar on desktop, slide-out drawer on phones
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authAPI, session } from '../api/api';
import ErrorBoundary from './ErrorBoundary';
import { Icons } from './icons';

const GROUPS = [
  { label: 'Main', links: [{ to: '/dashboard', label: 'Overview', icon: Icons.overview }] },
  {
    label: 'Content',
    links: [
      { to: '/posts', label: 'Posts', icon: Icons.posts },
      { to: '/ads', label: 'Ads (BUBU)', icon: Icons.ads },
      { to: '/events', label: 'Live Events', icon: Icons.events },
    ],
  },
  {
    label: 'Community',
    links: [
      { to: '/users', label: 'Users', icon: Icons.users },
      { to: '/reports', label: 'Reports', icon: Icons.reports },
      { to: '/broadcast', label: 'Broadcast', icon: Icons.broadcast },
    ],
  },
];
const TITLES: Record<string, string> = Object.fromEntries(GROUPS.flatMap((g) => g.links.map((l) => [l.to, l.label])));

/**
 * Tables turn into stacked cards on phones. The CSS needs each <td> to know its column name,
 * so copy header text into data-label whenever the page changes (incl. polling refreshes).
 */
function useTableLabels(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const label = () => {
      el.querySelectorAll('table.rt').forEach((t) => {
        const heads = Array.from(t.querySelectorAll('thead th')).map((th) => th.textContent?.trim() || '');
        t.querySelectorAll('tbody tr').forEach((tr) => {
          Array.from(tr.children).forEach((td, i) => {
            if (!td.hasAttribute('colspan') && td.getAttribute('data-label') !== heads[i]) td.setAttribute('data-label', heads[i] || '');
          });
        });
      });
    };
    label();
    const mo = new MutationObserver(label);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [root]);
}

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLElement>(null);
  const user = session.user();
  useTableLabels(contentRef);

  useEffect(() => setOpen(false), [pathname]); // close the drawer after navigating

  const logout = async () => {
    await authAPI.logout();
    session.clear();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="brand"><b>PLU</b><span>ADMIN</span></div>
        {GROUPS.map((g) => (
          <div key={g.label}>
            <div className="nav-group">{g.label}</div>
            {g.links.map((l) => (
              <NavLink key={l.to} to={l.to} end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                {l.icon}{l.label}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="sidebar-foot">
          <div className="me"><b>{user?.name || 'Admin'}</b>{user?.phone}</div>
          <button className="logout" onClick={logout}>{Icons.logout}Logout</button>
        </div>
      </aside>
      <div className={`scrim${open ? ' show' : ''}`} onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button onClick={() => setOpen(true)} aria-label="Open menu">{Icons.menu}</button>
          <span className="t">{TITLES[pathname] || 'Admin'}</span>
          <span className="b">PLU</span>
        </header>
        <main className="content" ref={contentRef}>
          {/* keyed by path so a crash on one page doesn't stick when you navigate away */}
          <ErrorBoundary key={pathname}><Outlet /></ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
