// src/components/EditModal.tsx — Neon Object Storage (no Cloudinary)
import { useState, useEffect } from 'react';
import type { Post } from '../types';
import { postAPI, uploadAPI } from '../api/api';

const CATEGORIES = ['entertainment', 'community', 'service', 'poster', 'news', 'rally'];

export default function EditModal({ post, onClose, onSuccess }: {
  post: Post;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState(post.title);
  const [description, setDescription] = useState(post.description || '');
  const [category, setCategory] = useState(post.category);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!post.photo_url) return;
      try {
        const url = await uploadAPI.signedUrl(post.photo_url);
        if (!cancelled) setPreviewUrl(url);
      } catch {
        // ignore preview failure
      }
    })();
    return () => { cancelled = true; };
  }, [post.photo_url]);

  const handleSave = async () => {
    setSaving(true);
    try {
      let media_url: string | undefined = undefined;
      if (file) {
        setUploading(true);
        const { key } = await uploadAPI.media(file);
        media_url = key;
        setUploading(false);
      }

<<<<<<< HEAD
      await postAPI.update(post.id, {
        title,
        category,
        description,
        ...(media_url !== undefined ? { media_url } : {}),
=======
      await fetch(`https://plu-backend-m7sb.onrender.com/api/posts/update/${post.id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          title, 
          category, 
          media_url, 
          description  // ← SEND description
        })
>>>>>>> ac3a0413b1049a9526c946ccd6526d9a3afb99f2
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || err.message || 'Failed to update');
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={modal.card} onClick={e => e.stopPropagation()}>
        <button style={modal.close} onClick={onClose}>×</button>
        <h2 style={modal.title}>EDIT POST</h2>

        <div style={modal.field}>
          <label style={modal.label}>Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={modal.input}
          />
        </div>

        <div style={modal.field}>
          <label style={modal.label}>Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={modal.textarea}
          />
        </div>

        <div style={modal.field}>
          <label style={modal.label}>Category</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            style={modal.input}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div style={modal.field}>
          <label style={modal.label}>Image</label>
          {(file || previewUrl) && (
            <img
              src={file ? URL.createObjectURL(file) : previewUrl!}
              style={modal.preview}
              alt=""
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={e => e.target.files?.[0] && setFile(e.target.files[0])}
            style={modal.fileInput}
          />
          {uploading && <p style={modal.uploading}>Uploading...</p>}
        </div>

        <div style={modal.actions}>
          <button
            onClick={handleSave}
            disabled={saving || uploading}
            style={modal.saveBtn}
          >
            {saving ? 'Saving...' : 'SAVE'}
          </button>
          <button onClick={onClose} style={modal.cancelBtn}>
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
}

const modal: { [key: string]: React.CSSProperties } = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 16, zIndex: 1000
  },
  card: {
    background: '#fff',
    padding: 24,
    borderRadius: 0,
    width: '100%',
    maxWidth: 500,
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    position: 'relative'
  },
  close: {
    position: 'absolute', top: 12, right: 16, background: 'none', border: 'none',
    fontSize: 24, color: '#999', cursor: 'pointer'
  },
  title: {
    color: '#4CAF50', textAlign: 'center', margin: '0 0 20px', fontSize: 20, fontWeight: 'bold'
  },
  field: { marginBottom: 16 },
  label: { display: 'block', marginBottom: 8, fontWeight: 'bold', fontSize: 14, color: '#333' },
  input: {
    width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 16
  },
  textarea: {
    width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 8,
    fontSize: 16, minHeight: 80, resize: 'vertical'
  },
  preview: {
    width: '100%', height: 150, objectFit: 'cover', borderRadius: 8, marginBottom: 8
  },
  fileInput: {
    width: '100%', padding: 8, border: '1px dashed #ccc', borderRadius: 8
  },
  uploading: { margin: '8px 0 0', color: '#4CAF50', fontSize: 12 },
  actions: { display: 'flex', gap: 10 },
  saveBtn: {
    flex: 1, padding: 12, background: '#4CAF50', color: '#fff',
    border: 'none', borderRadius: 8, fontWeight: 'bold'
  },
  cancelBtn: {
    flex: 1, padding: 12, background: '#f0f0f0', color: '#000',
    border: '1px solid #ddd', borderRadius: 8
  }
};
