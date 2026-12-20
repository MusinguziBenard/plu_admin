// src/pages/Overview.tsx — landing page: what needs attention right now
import { Link } from 'react-router-dom';
import { advertAPI, postAPI, reportAPI, userAPI, session } from '../api/api';
import { useLoader } from '../hooks/useLoader';
import { ErrorBanner, PageHeader, Spinner } from '../components/ui';

export default function Overview() {
  const { data, loading, error, reload } = useLoader(async () => {
    // allSettled: one failing endpoint shouldn't blank the whole page
    const [pending, adverts, reports, users] = await Promise.allSettled([
      postAPI.getPending(),
      advertAPI.list(1, 100),
      reportAPI.list('pending'),
      userAPI.list(1, undefined, 1),
    ]);
    const val = <T,>(r: PromiseSettledResult<T>) => (r.status === 'fulfilled' ? r.value : null);
    const p = val(pending), a = val(adverts), r = val(reports), u = val(users);
    if (!p && !a && !r && !u) throw new Error('Could not load dashboard data');
    const ads = a?.data.adverts ?? [];
    const now = Date.now();
    return {
      pendingPosts: p ? (Array.isArray(p.data) ? p.data.length : 0) : null,
      pendingReports: r ? (Array.isArray(r.data) ? r.data.length : 0) : null,
      totalUsers: u ? u.data.pagination.total : null,
      liveAds: a ? ads.filter((x) => x.is_active && (!x.starts_at || +new Date(x.starts_at) <= now) && (!x.ends_at || +new Date(x.ends_at) >= now)).length : null,
      impressions: ads.reduce((t, x) => t + (x.impression_count || 0), 0),
      clicks: ads.reduce((t, x) => t + (x.click_count || 0), 0),
    };
  }, [], 30000);

  const fmt = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toLocaleString());
  const name = session.user()?.name?.split(' ')[0] || 'admin';

  return (
    <div>
      <PageHeader title={`Welcome, ${name}`} />
      <ErrorBanner message={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : data && (
        <>
          <div className="stats">
            <Link to="/posts" className={`card stat${data.pendingPosts ? ' warn' : ''}`}>
              <div className="n">{fmt(data.pendingPosts)}</div><div className="l">Posts awaiting approval</div>
              <div className="hint">Review →</div>
            </Link>
            <Link to="/reports" className={`card stat${data.pendingReports ? ' warn' : ''}`}>
              <div className="n">{fmt(data.pendingReports)}</div><div className="l">Pending reports</div>
              <div className="hint">Moderate →</div>
            </Link>
            <Link to="/ads" className="card stat">
              <div className="n">{fmt(data.liveAds)}</div><div className="l">Ads live now</div>
              <div className="hint">Manage ads →</div>
            </Link>
            <Link to="/users" className="card stat">
              <div className="n">{fmt(data.totalUsers)}</div><div className="l">Registered users</div>
              <div className="hint">View users →</div>
            </Link>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <strong>Ad performance (all ads)</strong>
            <p style={{ margin: '8px 0 0', color: '#6b7280', fontSize: 14 }}>
              {fmt(data.impressions)} impressions · {fmt(data.clicks)} clicks ·{' '}
              {data.impressions ? ((data.clicks / data.impressions) * 100).toFixed(1) : '0.0'}% click-through rate
            </p>
          </div>
        </>
      )}
    </div>
  );
}
