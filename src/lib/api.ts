import type {
  AppSummary,
  EmergencyContact,
  GuestbookNote,
  HandbookChapter,
  HealthLog,
  KitItem,
  QuizQuestion,
  QuizScore,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getSummary: () => request<AppSummary>('/api/summary'),

  // Handbook chapters
  getChapters: (params?: { category?: string; search?: string; bookmarked?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    if (params?.bookmarked) qs.set('bookmarked', 'true');
    const query = qs.toString();
    return request<HandbookChapter[]>(`/api/chapters${query ? `?${query}` : ''}`);
  },
  getChapterBySlug: (slug: string) =>
    request<HandbookChapter>(`/api/chapters?slug=${encodeURIComponent(slug)}`),
  toggleBookmark: (id: number, is_bookmarked: boolean) =>
    request<HandbookChapter>('/api/chapters', {
      method: 'PUT',
      body: JSON.stringify({ id, is_bookmarked }),
    }),
  incrementChapterView: (id: number) =>
    request<HandbookChapter>('/api/chapters', {
      method: 'PUT',
      body: JSON.stringify({ id, increment_view: true }),
    }),

  // Emergency contacts
  getContacts: (role?: string) => {
    const query = role && role !== 'All' ? `?role=${encodeURIComponent(role)}` : '';
    return request<EmergencyContact[]>(`/api/contacts${query}`);
  },
  createContact: (payload: Omit<EmergencyContact, 'id' | 'created_at'>) =>
    request<EmergencyContact>('/api/contacts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateContact: (payload: Partial<EmergencyContact> & { id: number }) =>
    request<EmergencyContact>('/api/contacts', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteContact: (id: number) =>
    request<{ ok: boolean }>('/api/contacts', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),

  // First aid kit
  getKitItems: (params?: { section?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.section && params.section !== 'All') qs.set('section', params.section);
    if (params?.status && params.status !== 'All') qs.set('status', params.status);
    const query = qs.toString();
    return request<KitItem[]>(`/api/kit${query ? `?${query}` : ''}`);
  },
  createKitItem: (payload: Omit<KitItem, 'id' | 'created_at'>) =>
    request<KitItem>('/api/kit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateKitItem: (payload: Partial<KitItem> & { id: number }) =>
    request<KitItem>('/api/kit', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteKitItem: (id: number) =>
    request<{ ok: boolean }>('/api/kit', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),

  // Health logs
  getLogs: (params?: { member?: string; log_type?: string }) => {
    const qs = new URLSearchParams();
    if (params?.member && params.member !== 'All') qs.set('member', params.member);
    if (params?.log_type && params.log_type !== 'All') qs.set('log_type', params.log_type);
    const query = qs.toString();
    return request<HealthLog[]>(`/api/logs${query ? `?${query}` : ''}`);
  },
  createLog: (payload: Omit<HealthLog, 'id' | 'created_at'>) =>
    request<HealthLog>('/api/logs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateLog: (payload: Partial<HealthLog> & { id: number }) =>
    request<HealthLog>('/api/logs', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteLog: (id: number) =>
    request<{ ok: boolean }>('/api/logs', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),

  // Quiz
  getQuizData: () =>
    request<{ questions: QuizQuestion[]; scores: QuizScore[] }>('/api/quiz'),
  submitQuizScore: (payload: {
    player_name: string;
    role_tag: string;
    score: number;
    total_questions: number;
  }) =>
    request<QuizScore>('/api/quiz', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Guestbook & pledges
  getGuestbook: (note_type?: string) => {
    const query =
      note_type && note_type !== 'All' ? `?note_type=${encodeURIComponent(note_type)}` : '';
    return request<GuestbookNote[]>(`/api/guestbook${query}`);
  },
  createGuestbookNote: (payload: {
    author_name: string;
    role_tag: string;
    note_type: 'pledge' | 'appreciation' | 'tip';
    message: string;
  }) =>
    request<GuestbookNote>('/api/guestbook', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  likeGuestbookNote: (id: number) =>
    request<GuestbookNote>('/api/guestbook', {
      method: 'PUT',
      body: JSON.stringify({ id }),
    }),
  deleteGuestbookNote: (id: number) =>
    request<{ ok: boolean }>('/api/guestbook', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    }),
};
