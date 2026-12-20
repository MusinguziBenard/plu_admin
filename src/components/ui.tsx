// src/components/ui.tsx — shared building blocks (Modal, ErrorBanner, buttons, table styles)
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export const colors = { green: '#4CAF50', yellow: '#FFD400', red: '#FF4444', gold: '#D4AF37', grey: '#666' };

export function Modal({ title, onClose, children, wide }: {
  title: string; onClose: () => void; children: ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-overlay" style={ui.overlay} onClick={onClose}>
      <div className="modal-card" style={{ ...ui.card, maxWidth: wide ? 560 : 420 }} onClick={(e) => e.stopPropagation()}>
        <button style={ui.close} onClick={onClose} aria-label="Close">×</button>
        <h2 style={ui.title}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <div style={ui.error}>
      <span>{message}</span>
      {onRetry && <button style={ui.retry} onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function PageHeader({ title, count, children }: { title: string; count?: number; children?: ReactNode }) {
  return (
    <div style={ui.pageHeader}>
      <h2 style={ui.pageTitle}>{title}{count !== undefined ? ` (${count})` : ''}</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div style={ui.empty}>{text}</div>;
}

export function Spinner({ text = 'Loading…' }: { text?: string }) {
  return <div style={ui.empty}>{text}</div>;
}

export function Badge({ text, bg = '#eee', color = '#000' }: { text: string; bg?: string; color?: string }) {
  return <span style={{ ...ui.badge, background: bg, color }}>{text}</span>;
}

/** Tiny toast: const { toast, show } = useToast(); show('Saved'); {toast} */
export function useToast() {
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3500);
    return () => clearTimeout(t);
  }, [msg]);
  const toast = msg ? (
    <div style={{ ...ui.toast, background: msg.bad ? colors.red : '#222' }}>{msg.text}</div>
  ) : null;
  return { toast, show: (text: string, bad = false) => setMsg({ text, bad }) };
}

export const btn = (bg: string, fg = '#fff'): CSSProperties => ({
  background: bg, color: fg, border: 'none', padding: '6px 12px', borderRadius: 8,
  fontSize: 12, fontWeight: 'bold', cursor: 'pointer',
});

export const ui: { [k: string]: CSSProperties } = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 1000, overflowY: 'auto',
  },
  card: {
    background: '#fff', padding: 24, borderRadius: 12, width: '100%', position: 'relative',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)', maxHeight: '92vh', overflowY: 'auto',
  },
  close: { position: 'absolute', top: 10, right: 14, background: 'none', border: 'none', fontSize: 24, color: '#999', cursor: 'pointer' },
  title: { color: '#111', textAlign: 'left', margin: '0 0 18px', fontSize: 20, fontWeight: 800 },
  error: {
    background: '#fff1f0', border: '1px solid #ffccc7', color: '#a8071a', padding: '10px 14px',
    borderRadius: 8, marginBottom: 12, fontSize: 14, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center',
  },
  retry: { background: '#a8071a', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12 },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  pageTitle: { margin: 0, color: '#111827', fontSize: 24, fontWeight: 800, letterSpacing: -0.3 },
  empty: { padding: 32, textAlign: 'center', color: '#999', fontSize: 14 },
  badge: { padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 'bold', display: 'inline-block' },
  toast: { position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', color: '#fff', padding: '10px 18px', borderRadius: 8, fontSize: 14, zIndex: 2000 },
  tableWrapper: { overflowX: 'auto', border: '1px solid #eee', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: 24 },
  table: { width: '100%', minWidth: 700, borderCollapse: 'collapse' },
  cell: { padding: '12px 8px', fontSize: 14, textAlign: 'left', borderBottom: '1px solid #f0f0f0', verticalAlign: 'middle' },
  input: { width: '100%', padding: '11px 12px', marginBottom: 12, border: '1px solid #d1d5db', borderRadius: 10, fontSize: 16, boxSizing: 'border-box', background: '#fff' },
  label: { display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 4 },
  submit: { width: '100%', padding: 14, background: '#111', color: '#FFD400', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' },
  primary: { background: colors.yellow, color: '#000', border: 'none', padding: '10px 18px', borderRadius: 25, fontSize: 14, fontWeight: 'bold', cursor: 'pointer' },
  select: { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 10, fontSize: 16, background: '#fff' },
};
