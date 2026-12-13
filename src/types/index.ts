// src/types/index.ts
export interface User {
  id: string;
  name: string;
  phone: string;
  avatar_url?: string;
  location?: string;
  role?: string;
}

export interface Post {
  id: string;
  title: string;
  description?: string;
  /** Neon object key (e.g. uploads/userid/uuid.jpg) or legacy Cloudinary URL */
  photo_url?: string;
  video_url?: string;
  status: 'pending' | 'posted' | 'rejected';
  category: string;
  user_id: string;
  user: User;
  likes_count?: number;
  is_liked?: boolean;
  created_at: string;
  updated_at?: string;
}
