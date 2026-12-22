export interface KeyFact {
  label: string;
  value: string;
  detail: string;
}

export interface ChapterStep {
  title: string;
  description: string;
  tip?: string;
}

export interface HandbookChapter {
  id: number;
  slug: string;
  chapter_number: number;
  title: string;
  subtitle: string;
  category: string;
  read_time: string;
  age_focus: string;
  icon_name: string;
  image_url: string;
  summary: string;
  key_facts: KeyFact[];
  steps: ChapterStep[];
  red_flags: string[];
  do_items: string[];
  dont_items: string[];
  is_bookmarked: boolean;
  views_count: number;
  created_at?: string;
}

export interface EmergencyContact {
  id: number;
  name: string;
  role: string;
  phone: string;
  alt_phone: string | null;
  address: string | null;
  hours: string | null;
  notes: string | null;
  is_primary: boolean;
  created_at?: string;
}

export interface KitItem {
  id: number;
  name: string;
  section: string;
  quantity: number;
  unit: string;
  status: 'stocked' | 'low' | 'missing';
  expiry_date: string | null;
  usage_note: string | null;
  essential: boolean;
  created_at?: string;
}

export interface HealthLog {
  id: number;
  member_name: string;
  member_role: string;
  log_type: string;
  value_num: number | null;
  value_text: string;
  unit: string | null;
  notes: string | null;
  logged_date: string;
  created_at?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  category: string;
  options: string[];
  correct_index: number;
  explanation: string;
  difficulty: string;
}

export interface QuizScore {
  id: number;
  player_name: string;
  role_tag: string;
  score: number;
  total_questions: number;
  created_at?: string;
}

export interface GuestbookNote {
  id: number;
  author_name: string;
  role_tag: string;
  note_type: 'pledge' | 'appreciation' | 'tip';
  message: string;
  likes: number;
  created_at?: string;
}

export interface AppSummary {
  chapters_count: number;
  bookmarked_count: number;
  contacts_count: number;
  kit_total: number;
  kit_stocked: number;
  kit_readiness: number;
  logs_count: number;
  quiz_attempts: number;
  pledges_count: number;
}
