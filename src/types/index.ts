// src/types/index.ts — FULL FILE: TYPE DEFINITIONS
export interface User {
  id: string;
  name: string;
  phone: string;
  avatar_url?: string;
  location?: string;
}

export interface Post {
  id: string;
  title: string;
  description?: string;
  photo_url?: string;
  video_url?: string;
  status: 'pending' | 'posted' | 'rejected';
  category: string;
  user_id: string;
  user: User;
  likes_count: number;
  is_liked: boolean;
  created_at: string;
  updated_at: string;
}