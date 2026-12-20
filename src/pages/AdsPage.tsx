// src/pages/AdsPage.tsx — BUBU adverts: create, edit, schedule, pause, delete, see clicks/impressions
import { useEffect, useState } from 'react';
import { advertAPI, errorMessage, uploadAPI } from '../api/api';
import type { Advert, AdvertInput, ProductType } from '../types';
import { useLoader } from '../hooks/useLoader';
import { Badge, btn, colors, Empty, ErrorBanner, Modal, PageHeader, Spinner, ui, useToast } from '../components/ui';

const TYPES: ProductType[] = ['product', 'app', 'software', 'service', 'other'];

function adState(a: Advert): { text: string; bg: string; color: string } {
  const now = Date.now();
  if (!a.is_active) return { text: 'PAUSED', bg: '#eee', color: '#555' };
  if (a.starts_at && new Date(a.starts_at).getTime() > now) return { text: 'SCHEDULED', bg: '#E3F2FD', color: '#0D47A1' };
  if (a.ends_at && new Date(a.ends_at).getTime() < now) return { text: 'ENDED', bg: '#FFEBEE', color: '#B71C1C' };
  return { text: 'LIVE', bg: '#E8F5E9', color: '#1B5E20' };
}

const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export default function AdsPage() {
  const [editing, setEditing] = useState<Advert | 'new' | null>(null);
  const { toast, show } = useToast();
  const { data, loading, error, reload, refresh } = useLoader(() => advertAPI.list(1, 100).then((r) => r.data), [], 20000);
  const adverts = data?.adverts ?? [];

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); show(ok); refresh(); } catch (e) { show(errorMessage(e), true); }
  };
  const toggle = (a: Advert) => act(() => advertAPI.update(a.id, { is_active: !a.is_active }), a.is_active ? 'Ad paused' : 'Ad activated');
  const remove = (a: Advert) => {
    if (window.confirm(`Delete "${a.title}" permanently?`)) act(() => advertAPI.remove(a.id), 'Ad deleted');
  };

  const totals = adverts.reduce((t, a) => ({ i: t.i + (a.impression_count || 0), c: t.c + (a.click_count || 0) }), { i: 0, c: 0 });

  return (
    <div>
      <PageHeader title="Ads — BUBU (Buy Uganda Build Uganda)" count={data?.pagination.total}>
        <button style={ui.primary} onClick={() => setEditing('new')}>+ New Ad</button>
      </PageHeader>
      <ErrorBanner message={error} onRetry={reload} />
      {adverts.length > 0 && (
        <p style={{ color: '#666', fontSize: 13, marginTop: 0 }}>
          {totals.i.toLocaleString()} impressions · {totals.c.toLocaleString()} clicks ·{' '}
          {totals.i ? ((totals.c / totals.i) * 100).toFixed(1) : '0.0'}% CTR overall
        </p>
      )}
      {loading && !data ? <Spinner /> : (
        <div style={ui.tableWrapper}>
          <table style={{ ...ui.table, minWidth: 900 }}>
            <thead>
              <tr><th>IMG</th><th>TITLE</th><th>TYPE</th><th>STATUS</th><th>PRIORITY</th><th>SCHEDULE</th><th>VIEWS / CLICKS</th><th>ACTIONS</th></tr>
            </thead>
            <tbody>
              {adverts.length === 0 && <tr><td colSpan={8}><Empty text="No ads yet — create your first one" /></td></tr>}
              {adverts.map((a) => {
                const st = adState(a);
                const ctr = a.impression_count ? ((a.click_count / a.impression_count) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={a.id}>
                    <td style={ui.cell}>
                      <img src={a.image_url} alt="" style={{ width: 72, height: 44, objectFit: 'cover', borderRadius: 6, background: '#f5f5f5' }} />
                    </td>
                    <td style={ui.cell}>
                      <strong>{a.title}</strong>
                      <div style={{ fontSize: 12, color: '#777', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {a.action_label ? `[${a.action_label}] ` : ''}{a.link_url || 'no link'}
                      </div>
                    </td>
                    <td style={ui.cell}><Badge text={a.product_type.toUpperCase()} bg={colors.yellow} /></td>
                    <td style={ui.cell}><Badge text={st.text} bg={st.bg} color={st.color} /></td>
                    <td style={ui.cell}>{a.priority}</td>
                    <td style={{ ...ui.cell, fontSize: 12 }}>{fmt(a.starts_at)}<br />→ {fmt(a.ends_at)}</td>
                    <td style={ui.cell}>{a.impression_count} / {a.click_count}<div style={{ fontSize: 11, color: '#777' }}>{ctr}% CTR</div></td>
                    <td style={ui.cell}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button style={btn(a.is_active ? '#888' : colors.green)} onClick={() => toggle(a)}>{a.is_active ? 'Pause' : 'Activate'}</button>
                        <button style={btn(colors.yellow, '#000')} onClick={() => setEditing(a)}>Edit</button>
                        <button style={btn(colors.red)} onClick={() => remove(a)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <AdModal
          advert={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(msg) => { show(msg); refresh(); }}
        />
      )}
      {toast}
    </div>
  );
}

// ISO <-> <input type="datetime-local">
const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function AdModal({ advert, onClose, onSaved }: { advert: Advert | null; onClose: () => void; onSaved: (msg: string) => void }) {
  const [title, setTitle] = useState(advert?.title || '');
  const [description, setDescription] = useState(advert?.description || '');
  const [linkUrl, setLinkUrl] = useState(advert?.link_url || '');
  const [actionLabel, setActionLabel] = useState(advert?.action_label || '');
  const [productType, setProductType] = useState<ProductType>(advert?.product_type || 'product');
  const [priority, setPriority] = useState(String(advert?.priority ?? 0));
  const [startsAt, setStartsAt] = useState(toLocalInput(advert?.starts_at));
  const [endsAt, setEndsAt] = useState(toLocalInput(advert?.ends_at));
  const [active, setActive] = useState(advert?.is_active ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(advert?.image_url || null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const canSave = title.trim().length >= 2 && (advert || file) && !saving;

  const save = async () => {
    setErr('');
    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
      setErr('End time must be after the start time');
      return;
    }
    setSaving(true);
    try {
      // Only upload when a new image was picked. On edit we never resend image_url otherwise,
      // because the API returns a temporary signed URL there, not the storage key.
      let image_url: string | undefined;
      if (file) image_url = (await uploadAPI.media(file)).key;

      const body = {
        title: title.trim(),
        description: description.trim() || null,
        link_url: linkUrl.trim() || null,
        action_label: actionLabel.trim() || null,
        product_type: productType,
        priority: Number(priority) || 0,
        starts_at: fromLocalInput(startsAt),
        ends_at: fromLocalInput(endsAt),
        is_active: active,
      };
      if (advert) {
        await advertAPI.update(advert.id, { ...body, ...(image_url ? { image_url } : {}) });
        onSaved('Ad updated');
      } else {
        await advertAPI.create({ ...body, image_url: image_url! } as AdvertInput);
        onSaved('Ad created');
      }
      onClose();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={advert ? 'EDIT AD' : 'NEW AD'} onClose={onClose} wide>
      <label style={ui.label}>Banner image {advert ? '(leave empty to keep current)' : '*'}</label>
      {preview && <img src={preview} alt="" style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }} />}
      <input type="file" accept="image/*" style={ui.input} onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])} />

      <label style={ui.label}>Title *</label>
      <input style={ui.input} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />

      <label style={ui.label}>Description</label>
      <textarea style={{ ...ui.input, minHeight: 70, resize: 'vertical' }} value={description} onChange={(e) => setDescription(e.target.value)} />

      <label style={ui.label}>Link (opens when the banner/button is tapped)</label>
      <input style={ui.input} placeholder="https://…" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />

      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={ui.label}>Button label (optional)</label>
          <input style={ui.input} placeholder="Visit, Download…" maxLength={40} value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={ui.label}>Type</label>
          <select style={ui.input} value={productType} onChange={(e) => setProductType(e.target.value as ProductType)}>
            {TYPES.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={ui.label}>Starts (optional)</label>
          <input type="datetime-local" style={ui.input} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={ui.label}>Ends (optional)</label>
          <input type="datetime-local" style={ui.input} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <label style={ui.label}>Priority (higher shows first)</label>
          <input type="number" style={ui.input} value={priority} onChange={(e) => setPriority(e.target.value)} />
        </div>
        <label style={{ flex: 1, fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
        </label>
      </div>

      {err && <div style={{ ...ui.error, marginBottom: 12 }}>{err}</div>}
      <button style={{ ...ui.submit, opacity: canSave ? 1 : 0.6 }} disabled={!canSave} onClick={save}>
        {saving ? 'Saving…' : advert ? 'SAVE CHANGES' : 'CREATE AD'}
      </button>
    </Modal>
  );
}
