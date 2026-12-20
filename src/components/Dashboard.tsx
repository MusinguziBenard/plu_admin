// src/components/Dashboard.tsx — Neon-compatible (signed image URLs)
import { useEffect, useState } from 'react';
import { postAPI, uploadAPI, errorMessage } from '../api/api';
import type { Post } from '../types';
import PostModal from './PostModal';
import EditModal from './EditModal';
import { useLoader } from '../hooks/useLoader';
import { Empty, ErrorBanner, PageHeader, Spinner, useToast } from './ui';

/** Resolve photo_url (key or legacy URL) to a displayable src */
function SignedThumb({ photoUrl }: { photoUrl?: string | null }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!photoUrl) {
      setSrc(null);
      return;
    }
    (async () => {
      try {
        const url = await uploadAPI.signedUrl(photoUrl);
        if (!cancelled) setSrc(url);
      } catch {
        if (!cancelled) setSrc(null);
      }
    })();
    return () => { cancelled = true; };
  }, [photoUrl]);

  if (!src) {
    return <div style={styles.noImage}>—</div>;
  }
  return <img src={src} style={styles.thumb} alt="" />;
}

export default function Dashboard() {
  const [showCreate, setShowCreate] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const { toast, show } = useToast();

  const { data, loading, error, reload, refresh } = useLoader(async () => {
    const [feedRes, pendingRes] = await Promise.all([postAPI.getFeed(), postAPI.getPending()]);
    return {
      posted: Array.isArray(feedRes.data) ? feedRes.data : [],
      pending: Array.isArray(pendingRes.data) ? pendingRes.data : [],
    };
  }, [], 15000);
  const posted = data?.posted ?? [];
  const pending = data?.pending ?? [];

  const act = async (fn: () => Promise<unknown>, okMsg: string) => {
    try { await fn(); show(okMsg); refresh(); } catch (e) { show(errorMessage(e), true); }
  };

  const handleApprove = (id: string) => act(() => postAPI.approve(id), 'Post approved');
  const handleReject = (id: string) => {
    const reason = window.prompt('Reason for rejecting (sent to the author, optional):');
    if (reason === null) return;
    act(() => postAPI.reject(id, reason || undefined), 'Post rejected');
  };
  const handleDelete = (id: string) => {
    if (window.confirm('Delete this post permanently?')) act(() => postAPI.delete(id), 'Post deleted');
  };

  return (
    <div>
      <PageHeader title="Posts">
        <button onClick={() => setShowCreate(true)} style={styles.addBtn}>+ Add Post</button>
      </PageHeader>
      <ErrorBanner message={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : (
        <>
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>PENDING POSTS ({pending.length})</h3>
            <PostsTable posts={pending} onApprove={handleApprove} onReject={handleReject} onEdit={setEditingPost} onDelete={handleDelete} />
          </div>
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>LIVE POSTS ({posted.length})</h3>
            <PostsTable posts={posted} onEdit={setEditingPost} onDelete={handleDelete} />
          </div>
        </>
      )}
      {showCreate && <PostModal onClose={() => setShowCreate(false)} onSuccess={refresh} />}
      {editingPost && <EditModal post={editingPost} onClose={() => setEditingPost(null)} onSuccess={refresh} />}
      {toast}
    </div>
  );
}

function PostsTable({ posts, onApprove, onReject, onEdit, onDelete }: {
  posts: Post[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onEdit: (p: Post) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div style={styles.tableWrapper}>
      <table style={styles.table}>
        <thead>
          <tr><th>IMG</th><th>TITLE</th><th>DETAILS</th><th>USER</th><th>CATEGORY</th><th>ACTIONS</th></tr>
        </thead>
        <tbody>
          {posts.length === 0 && <tr><td colSpan={6}><Empty text="Nothing here" /></td></tr>}
          {posts.map((p) => (
            <TableRow key={p.id} post={p} onApprove={onApprove} onReject={onReject} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TableRow = ({ post, onApprove, onReject, onEdit, onDelete }: {
  post: Post;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => void;
}) => {
  return (
    <tr style={styles.row}>
      <td style={styles.cell}>
        <SignedThumb photoUrl={post.photo_url} />
      </td>
      <td style={styles.cell}><strong>{post.title}</strong></td>
      <td style={styles.cell}>
        <div style={styles.details}>
          {post.description || '—'}
        </div>
      </td>
      <td style={styles.cell}>{post.user?.name || '—'}</td>
      <td style={styles.cell}><span style={styles.category}>{post.category}</span></td>
      <td style={styles.cell}>
        <div style={styles.actions}>
          {onApprove && (
            <button onClick={() => onApprove(post.id)} style={styles.approveBtn}>Approve</button>
          )}
          {onReject && (
            <button onClick={() => onReject(post.id)} style={styles.rejectBtn}>Reject</button>
          )}
          <button onClick={() => onEdit(post)} style={styles.editBtn}>Edit</button>
          <button onClick={() => onDelete(post.id)} style={styles.deleteBtn}>Delete</button>
        </div>
      </td>
    </tr>
  );
};

// STYLES — STATE HOUSE FINAL
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    background: '#fff',
    color: '#000',
    padding: '16px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid #eee',
    marginBottom: 12
  },
  logo: { display: 'flex', alignItems: 'baseline', gap: 6 },
  logoText: { fontSize: 28, fontWeight: '900', color: '#4CAF50' },
  logoSub: { fontSize: 13, color: '#666', fontWeight: '600' },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #ccc',
    color: '#000',
    padding: '6px 12px',
    borderRadius: 8,
    fontSize: 14,
    cursor: 'pointer'
  },
  secondRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: 20
  },
  addBtn: {
    background: '#FFD400',
    color: '#000',
    border: 'none',
    padding: '8px 16px',
    borderRadius: 25,
    fontSize: 14,
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6
  },
  section: { marginBottom: 40 },
  sectionTitle: {
    color: '#4CAF50',
    fontSize: 18,
    fontWeight: 'bold',
    margin: '0 0 12px 0',
    paddingLeft: 4
  },
  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid #eee',
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  table: { width: '100%', minWidth: 700, borderCollapse: 'collapse' },
  row: { borderBottom: '1px solid #f0f0f0' },
  cell: { padding: '12px 8px', fontSize: 14, textAlign: 'left' },
  thumb: { width: 48, height: 48, borderRadius: 8, objectFit: 'cover' },
  noImage: { width: 48, height: 48, background: '#f5f5f5', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#999' },
  details: {
    maxWidth: 180,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 13,
    color: '#555'
  },
  category: {
    background: '#FFD400',
    color: '#000',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 'bold',
    display: 'inline-block'
  },
  actions: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  approveBtn: {
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    padding: '4px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  rejectBtn: {
    background: '#888', color: '#fff', border: 'none', padding: '4px 8px',
    borderRadius: 6, fontSize: 11, fontWeight: 'bold', cursor: 'pointer'
  },
  editBtn: {
    background: '#FFD400',
    color: '#000',
    border: 'none',
    padding: '4px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  deleteBtn: {
    background: '#FF4444',
    color: '#fff',
    border: 'none',
    padding: '4px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 'bold',
    cursor: 'pointer'
  }
};
