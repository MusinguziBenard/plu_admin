// src/pages/UsersPage.tsx — list users, promote/demote, suspend/unsuspend, delete
import { useState } from 'react';
import { errorMessage, session, userAPI } from '../api/api';
import { useLoader } from '../hooks/useLoader';
import { Badge, btn, colors, Empty, ErrorBanner, PageHeader, Spinner, ui, useToast } from '../components/ui';
import type { AdminUser } from '../types';

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const { toast, show } = useToast();
  const me = session.user();
  const { data, loading, error, reload, refresh } = useLoader(
    () => userAPI.list(page, role || undefined).then((r) => r.data), [page, role]
  );

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); show(ok); refresh(); } catch (e) { show(errorMessage(e), true); }
  };

  const users = (data?.users ?? []).filter((u) => {
    const s = q.trim().toLowerCase();
    return !s || u.name?.toLowerCase().includes(s) || u.phone?.includes(s);
  });

  const toggleRole = (u: AdminUser) => {
    const next = u.role === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Make ${u.name} ${next === 'admin' ? 'an ADMIN' : 'a regular user'}?`)) act(() => userAPI.setRole(u.id, next), `${u.name} is now ${next}`);
  };
  const toggleSuspend = (u: AdminUser) => {
    if (u.status === 'suspended') act(() => userAPI.unsuspend(u.id), `${u.name} reinstated`);
    else if (window.confirm(`Suspend ${u.name}? They will be logged out and blocked.`)) act(() => userAPI.suspend(u.id), `${u.name} suspended`);
  };
  const remove = (u: AdminUser) => {
    if (window.confirm(`Permanently delete ${u.name} and all their data? This cannot be undone.`)) act(() => userAPI.remove(u.id), `${u.name} deleted`);
  };

  return (
    <div>
      <PageHeader title="Users" count={data?.pagination.total}>
        <input style={{ ...ui.select, minWidth: 180 }} placeholder="Search this page…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select style={ui.select} value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }}>
          <option value="">All roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
      </PageHeader>
      <ErrorBanner message={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : (
        <div style={ui.tableWrapper}>
          <table style={ui.table}>
            <thead><tr><th>NAME</th><th>PHONE</th><th>LOCATION</th><th>ROLE</th><th>STATUS</th><th>JOINED</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {users.length === 0 && <tr><td colSpan={7}><Empty text="No users found" /></td></tr>}
              {users.map((u) => {
                const isMe = u.id === me?.id;
                return (
                  <tr key={u.id}>
                    <td style={ui.cell}><strong>{u.name}</strong></td>
                    <td style={ui.cell}>{u.phone}</td>
                    <td style={ui.cell}>{u.location || '—'}</td>
                    <td style={ui.cell}><Badge text={u.role.toUpperCase()} bg={u.role === 'admin' ? colors.yellow : '#eee'} /></td>
                    <td style={ui.cell}><Badge text={(u.status || 'active').toUpperCase()} bg={u.status === 'suspended' ? '#FFEBEE' : '#E8F5E9'} color={u.status === 'suspended' ? '#B71C1C' : '#1B5E20'} /></td>
                    <td style={ui.cell}>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td style={ui.cell}>
                      {isMe ? <span style={{ color: '#999', fontSize: 12 }}>you</span> : (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button style={btn(colors.yellow, '#000')} onClick={() => toggleRole(u)}>{u.role === 'admin' ? 'Demote' : 'Make admin'}</button>
                          {u.role !== 'admin' && (
                            <>
                              <button style={btn(u.status === 'suspended' ? colors.green : '#888')} onClick={() => toggleSuspend(u)}>{u.status === 'suspended' ? 'Unsuspend' : 'Suspend'}</button>
                              <button style={btn(colors.red)} onClick={() => remove(u)}>Delete</button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && data.pagination.totalPages > 1 && (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
          <button style={btn('#888')} disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
          <span style={{ fontSize: 13 }}>Page {page} of {data.pagination.totalPages}</span>
          <button style={btn('#888')} disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
      {toast}
    </div>
  );
}
