// src/components/PostModal.tsx — FINAL: 0 RADIUS + description
import { useState } from 'react';
import { postAPI } from '../api/api';

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/djug6gxbi/upload";
const UPLOAD_PRESET = "plu_media_uploads";
const CATEGORIES = ['entertainment', 'community', 'service', 'poster', 'news', 'rally'];

export default function PostModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('news');
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);

  const uploadImage = async (): Promise<string> => {
    if (!file) throw new Error("Select an image");
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    const res = await fetch(CLOUDINARY_URL, { method: 'POST', body: formData });
    const data = await res.json();
    return data.secure_url;
  };

  const handleSubmit = async () => {
    if (!title || !file) return;
    setPosting(true);
    try {
      setUploading(true);
      const media_url = await uploadImage();
      setUploading(false);

      await postAPI.create({ 
        title, 
        description,  // ← SEND description
        media_url, 
        media_type: 'image', 
        category 
      });

      onSuccess();
      onClose();
    } catch (err) {
      alert('Failed to post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={modal.card} onClick={e => e.stopPropagation()}>
        <button style={modal.close} onClick={onClose}>×</button>
        <h2 style={modal.title}>CREATE POST</h2>

        <input 
          placeholder="Title" 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          style={modal.input} 
        />

        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          style={modal.textarea}
        />

        <input 
          type="file" 
          accept="image/*" 
          onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} 
          style={modal.input} 
        />

        <select 
          value={category} 
          onChange={e => setCategory(e.target.value)} 
          style={modal.input}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
        </select>

        <button 
          onClick={handleSubmit} 
          disabled={posting || uploading} 
          style={modal.submit}
        >
          {uploading ? 'Uploading...' : posting ? 'Posting...' : 'PUBLISH'}
        </button>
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
    borderRadius: 0,  // ← 0 RADIUS
    width: '100%', 
    maxWidth: 400, 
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
  input: { 
    width: '100%', padding: 12, marginBottom: 16, border: '1px solid #ddd', 
    borderRadius: 8, fontSize: 16 
  },
  textarea: { 
    width: '100%', padding: 12, marginBottom: 16, border: '1px solid #ddd', 
    borderRadius: 8, fontSize: 16, minHeight: 80, resize: 'vertical' 
  },
  submit: { 
    width: '100%', padding: 14, background: '#4CAF50', color: '#fff', 
    border: 'none', borderRadius: 8, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' 
  }
};