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
  /** Storage key or (from the API) an already-signed / legacy URL */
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

export type ProductType = 'app' | 'software' | 'product' | 'service' | 'other';

export interface Advert {
  id: string;
  title: string;
  description?: string | null;
  image_url: string;
  link_url?: string | null;
  action_label?: string | null;
  product_type: ProductType;
  campaign: string;
  is_active: boolean;
  priority: number;
  starts_at?: string | null;
  ends_at?: string | null;
  click_count: number;
  impression_count: number;
  created_at: string;
  creator?: { id: string; name: string } | null;
}

export interface AdvertInput {
  title: string;
  description?: string | null;
  image_url: string;
  link_url?: string | null;
  action_label?: string | null;
  product_type: ProductType;
  priority: number;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active: boolean;
}

export interface Pagination { page: number; limit: number; total: number; totalPages: number }

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  location?: string;
  created_at: string;
  followers_count?: number;
  following_count?: number;
}

export interface AppReport {
  id: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken';
  post_id?: string | null;
  comment_id?: string | null;
  created_at: string;
  reporter?: { id: string; name: string; phone: string };
  Post?: { id: string; title: string; user_id: string } | null;
  post?: { id: string; title: string; user_id: string } | null;
  Comment?: { id: string; content: string; user_id: string } | null;
  comment?: { id: string; content: string; user_id: string } | null;
}

export interface LiveEvent {
  id: string;
  title: string;
  description?: string | null;
  image_url?: string | null;
  stream_url: string;
  scheduled_start: string;
  scheduled_end?: string | null;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  viewer_count: number;
  is_featured?: boolean;
  created_by?: string;
}
