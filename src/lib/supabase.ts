import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  tech_stack: string[];
  github_url?: string;
  live_url?: string;
  case_study_md?: string;
  status: "draft" | "published";
  featured: boolean;
  updated_at: string;
}

export interface Writeup {
  id: string;
  title: string;
  slug: string;
  tag: string;
  excerpt: string;
  content_md: string;
  read_time: string;
  status: "draft" | "published";
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  subject?: string;
  body: string;
  is_read: boolean;
  created_at: string;
}
