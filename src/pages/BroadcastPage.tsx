// src/pages/BroadcastPage.tsx — push + in-app notification to every user
import { useState } from 'react';
import { errorMessage, notificationAPI } from '../api/api';
import { ui } from '../components/ui';

export default function BroadcastPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const send = async () => {
    if (!window.confirm('Send this notification to ALL users now?')) return;
    setSending(true);
    setResult(null);
    try {
      const res = await notificationAPI.broadcast(title.trim(), message.trim());
      setResult({ ok: true, text: res.data.message });
      setTitle('');
      setMessage('');
    } catch (e) {
      setResult({ ok: false, text: errorMessage(e) });
    } finally {
      setSending(false);
    }
  };

  const ready = title.trim() && message.trim() && !sending;
  return (
    <div style={{ maxWidth: 520 }}>
      <h2 style={ui.pageTitle}>Broadcast notification</h2>
      <p style={{ color: '#666', fontSize: 14 }}>Sends a push notification to every user with the app installed, and shows it live to anyone currently online.</p>
      <label style={ui.label}>Title</label>
      <input style={ui.input} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
      <label style={ui.label}>Message</label>
      <textarea style={{ ...ui.input, minHeight: 110, resize: 'vertical' }} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} />
      {result && <div style={{ ...ui.error, ...(result.ok ? { background: '#f6ffed', borderColor: '#b7eb8f', color: '#135200' } : {}) }}>{result.text}</div>}
      <button style={{ ...ui.submit, opacity: ready ? 1 : 0.6 }} disabled={!ready} onClick={send}>
        {sending ? 'Sending…' : 'SEND TO ALL USERS'}
      </button>
    </div>
  );
}
