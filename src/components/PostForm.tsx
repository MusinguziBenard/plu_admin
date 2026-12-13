// src/components/PostForm.tsx — Neon Object Storage (no Cloudinary)
import { useState } from 'react';
import { postAPI, uploadAPI } from '../api/api';

const CATEGORIES = ['entertainment', 'community', 'service', 'poster', 'news', 'rally'];

export default function PostForm({ onSuccess }: { onSuccess: () => void }) {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('news');
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !file || !category) return;

    setPosting(true);
    try {
      setUploading(true);
      const { key } = await uploadAPI.media(file);
      setUploading(false);

      await postAPI.create({
        title,
        media_url: key,
        media_type: 'image',
        category,
      });

      onSuccess();
      setTitle('');
      setFile(null);
      const input = document.getElementById('file-input') as HTMLInputElement | null;
      if (input) input.value = '';
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Failed to post');
    } finally {
      setPosting(false);
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 30 }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: 8 }}
          required
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>Image</label>
        <input
          id="file-input"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ width: '100%', padding: 10 }}
          required
        />
        {uploading && <p>Uploading to Neon storage...</p>}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>Category</label>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: 8 }}
        >
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={posting || uploading}
        style={{
          padding: 12,
          background: posting || uploading ? '#ccc' : '#000',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          fontWeight: 'bold',
          cursor: posting || uploading ? 'not-allowed' : 'pointer'
        }}
      >
        {posting ? 'Posting...' : uploading ? 'Uploading...' : 'CREATE POST'}
      </button>
    </form>
  );
}
