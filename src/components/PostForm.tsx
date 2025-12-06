// src/components/PostForm.tsx — FULL FILE: CLOUDINARY UPLOAD (LOGIC = PostListing.tsx)
import { useState } from 'react';
import { postAPI } from '../api/api';

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/djug6gxbi/upload";
const UPLOAD_PRESET = "plu_media_uploads";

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

  const uploadToCloudinary = async (): Promise<string> => {
    if (!file) throw new Error("No file selected");

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const res = await fetch(CLOUDINARY_URL, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!data.secure_url) throw new Error("Upload failed");
    return data.secure_url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !file || !category) return;

    setPosting(true);
    try {
      setUploading(true);
      const media_url = await uploadToCloudinary();
      setUploading(false);

      await postAPI.create({
        title,
        media_url,
        media_type: 'image',
        category,
      });

      onSuccess();
      setTitle('');
      setFile(null);
      (document.getElementById('file-input') as HTMLInputElement).value = '';
    } catch (err: any) {
      alert(err.message || 'Failed to post');
    } finally {
      setPosting(false);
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
        {uploading && <p>Uploading to Cloudinary...</p>}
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