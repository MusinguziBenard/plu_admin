// src/pages/ReportsPage.tsx — moderation queue for user reports
import { useState } from 'react';
import { errorMessage, reportAPI } from '../api/api';
import { useLoader } from '../hooks/useLoader';
import { Badge, btn, colors, Empty, ErrorBanner, PageHeader, Spinner, ui, useToast } from '../components/ui';
import type { AppReport } from '../types';

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  pending: { bg: '#FFF8E1', color: '#8D6E00' },
  reviewed: { bg: '#E3F2FD', color: '#0D47A1' },
  dismissed: { bg: '#eee', color: '#555' },
  action_taken: { bg: '#E8F5E9', color: '#1B5E20' },
};

export default function ReportsPage() {
  const [status, setStatus] = useState('pending');
  const { toast, show } = useToast();
  const { data, loading, error, reload, refresh } = useLoader(
    () => reportAPI.list(status || undefined).then((r) => (Array.isArray(r.data) ? r.data : [])), [status], 20000
  );
  const reports = data ?? [];

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); show(ok); refresh(); } catch (e) { show(errorMessage(e), true); }
  };
  const confirmDo = (msg: string, fn: () => Promise<unknown>, ok: string) => window.confirm(msg) && act(fn, ok);

  const targetOf = (r: AppReport) => {
    const post = r.post || r.Post;
    const comment = r.comment || r.Comment;
    if (post) return `Post: ${post.title}`;
    if (comment) return `Comment: ${comment.content?.slice(0, 80)}`;
    return r.post_id ? 'Post (already removed)' : r.comment_id ? 'Comment (already removed)' : '—';
  };

  return (
    <div>
      <PageHeader title="Reports" count={reports.length}>
        <select style={ui.select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="action_taken">Action taken</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </PageHeader>
      <ErrorBanner message={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : (
        <div style={ui.tableWrapper}>
          <table style={{ ...ui.table, minWidth: 800 }}>
            <thead><tr><th>REPORTED</th><th>REASON</th><th>BY</th><th>DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {reports.length === 0 && <tr><td colSpan={6}><Empty text="No reports" /></td></tr>}
              {reports.map((r) => {
                const st = STATUS_STYLE[r.status] || STATUS_STYLE.reviewed;
                const hasPost = !!(r.post || r.Post);
                const hasComment = !!(r.comment || r.Comment);
                return (
                  <tr key={r.id}>
                    <td style={{ ...ui.cell, maxWidth: 240 }}>{targetOf(r)}</td>
                    <td style={ui.cell}>
                      <strong>{r.reason}</strong>
                      {r.description && <div style={{ fontSize: 12, color: '#666' }}>{r.description}</div>}
                    </td>
                    <td style={ui.cell}>{r.reporter?.name || '—'}</td>
                    <td style={ui.cell}>{new Date(r.created_at).toLocaleDateString()}</td>
                    <td style={ui.cell}><Badge text={r.status.replace('_', ' ').toUpperCase()} bg={st.bg} color={st.color} /></td>
                    <td style={ui.cell}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {hasPost && <button style={btn(colors.red)} onClick={() => confirmDo('Delete the reported post?', () => reportAPI.setStatus(r.id, 'action_taken', 'delete_post'), 'Post deleted')}>Delete post</button>}
                        {hasComment && <button style={btn(colors.red)} onClick={() => confirmDo('Delete the reported comment?', () => reportAPI.setStatus(r.id, 'action_taken', 'delete_comment'), 'Comment deleted')}>Delete comment</button>}
                        {r.status !== 'reviewed' && <button style={btn(colors.green)} onClick={() => act(() => reportAPI.setStatus(r.id, 'reviewed'), 'Marked reviewed')}>Reviewed</button>}
                        {r.status !== 'dismissed' && <button style={btn('#888')} onClick={() => act(() => reportAPI.setStatus(r.id, 'dismissed', 'dismiss'), 'Dismissed')}>Dismiss</button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {toast}
    </div>
  );
}
