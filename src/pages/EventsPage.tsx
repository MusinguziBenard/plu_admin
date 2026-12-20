// src/pages/EventsPage.tsx — live events: schedule, go live, end, cancel, delete
import { useEffect, useState } from 'react';
import { errorMessage, eventAPI, uploadAPI } from '../api/api';
import { useLoader } from '../hooks/useLoader';
import { Badge, btn, colors, Empty, ErrorBanner, Modal, PageHeader, Spinner, ui, useToast } from '../components/ui';
import type { LiveEvent } from '../types';

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  scheduled: { bg: '#E3F2FD', color: '#0D47A1' },
  live: { bg: '#FFEBEE', color: '#B71C1C' },
  ended: { bg: '#eee', color: '#555' },
  cancelled: { bg: '#FFF8E1', color: '#8D6E00' },
};

export default function EventsPage() {
  const [creating, setCreating] = useState(false);
  const { toast, show } = useToast();
  const { data, loading, error, reload, refresh } = useLoader(
    () => eventAPI.list().then((r) => (Array.isArray(r.data) ? r.data : [])), [], 20000
  );
  const events = [...(data ?? [])].sort((a, b) => +new Date(b.scheduled_start) - +new Date(a.scheduled_start));

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); show(ok); refresh(); } catch (e) { show(errorMessage(e), true); }
  };

  return (
    <div>
      <PageHeader title="Live Events" count={events.length}>
        <button style={ui.primary} onClick={() => setCreating(true)}>+ New Event</button>
      </PageHeader>
      <ErrorBanner message={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : (
        <div style={ui.tableWrapper}>
          <table style={ui.table}>
            <thead><tr><th>TITLE</th><th>STARTS</th><th>STATUS</th><th>VIEWERS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {events.length === 0 && <tr><td colSpan={5}><Empty text="No events" /></td></tr>}
              {events.map((ev: LiveEvent) => {
                const st = STATUS_STYLE[ev.status] || STATUS_STYLE.ended;
                return (
                  <tr key={ev.id}>
                    <td style={ui.cell}><strong>{ev.title}</strong><div style={{ fontSize: 12, color: '#777', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.stream_url}</div></td>
                    <td style={ui.cell}>{new Date(ev.scheduled_start).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td style={ui.cell}><Badge text={ev.status.toUpperCase()} bg={st.bg} color={st.color} /></td>
                    <td style={ui.cell}>{ev.viewer_count ?? 0}</td>
                    <td style={ui.cell}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {ev.status === 'scheduled' && <button style={btn(colors.green)} onClick={() => act(() => eventAPI.setStatus(ev.id, 'live'), 'Event is live')}>Go live</button>}
                        {ev.status === 'live' && <button style={btn('#888')} onClick={() => act(() => eventAPI.setStatus(ev.id, 'ended'), 'Event ended')}>End</button>}
                        {(ev.status === 'scheduled') && <button style={btn(colors.yellow, '#000')} onClick={() => act(() => eventAPI.setStatus(ev.id, 'cancelled'), 'Event cancelled')}>Cancel</button>}
                        <button style={btn(colors.red)} onClick={() => window.confirm(`Delete "${ev.title}"?`) && act(() => eventAPI.remove(ev.id), 'Event deleted')}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {creating && <EventModal onClose={() => setCreating(false)} onSaved={() => { show('Event created'); refresh(); }} />}
      {toast}
    </div>
  );
}

function EventModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const ready = title.trim() && streamUrl.trim() && start && !saving;

  const save = async () => {
    setErr('');
    if (end && new Date(end) <= new Date(start)) { setErr('End must be after the start'); return; }
    setSaving(true);
    try {
      const image_url = file ? (await uploadAPI.media(file)).key : undefined;
      await eventAPI.create({
        title: title.trim(),
        description: description.trim() || undefined,
        stream_url: streamUrl.trim(),
        scheduled_start: new Date(start).toISOString(),
        scheduled_end: end ? new Date(end).toISOString() : undefined,
        image_url,
      });
      onSaved();
      onClose();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="NEW LIVE EVENT" onClose={onClose}>
      <label style={ui.label}>Title *</label>
      <input style={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} />
      <label style={ui.label}>Description</label>
      <textarea style={{ ...ui.input, minHeight: 70, resize: 'vertical' }} value={description} onChange={(e) => setDescription(e.target.value)} />
      <label style={ui.label}>Stream URL *</label>
      <input style={ui.input} placeholder="https://…" value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} />
      <label style={ui.label}>Starts *</label>
      <input type="datetime-local" style={ui.input} value={start} onChange={(e) => setStart(e.target.value)} />
      <label style={ui.label}>Ends (optional)</label>
      <input type="datetime-local" style={ui.input} value={end} onChange={(e) => setEnd(e.target.value)} />
      <label style={ui.label}>Cover image (optional)</label>
      {preview && <img src={preview} alt="" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }} />}
      <input type="file" accept="image/*" style={ui.input} onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} />
      {err && <div style={{ ...ui.error, marginBottom: 12 }}>{err}</div>}
      <button style={{ ...ui.submit, opacity: ready ? 1 : 0.6 }} disabled={!ready} onClick={save}>{saving ? 'Saving…' : 'CREATE EVENT'}</button>
    </Modal>
  );
}
