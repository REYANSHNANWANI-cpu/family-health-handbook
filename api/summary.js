import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const [chapters, contacts, kit, logs, scores, notes] = await Promise.all([
      supabase.from('handbook_chapters').select('id, is_bookmarked, views_count'),
      supabase.from('emergency_contacts').select('id'),
      supabase.from('kit_items').select('id, status, essential'),
      supabase.from('health_logs').select('id'),
      supabase.from('quiz_scores').select('id, score, total_questions'),
      supabase.from('guestbook_notes').select('id, note_type'),
    ]);

    const kitList = kit.data || [];
    const stockedCount = kitList.filter((i) => i.status === 'stocked').length;
    const lowCount = kitList.filter((i) => i.status === 'low').length;
    const readiness =
      kitList.length > 0
        ? Math.round(((stockedCount + lowCount * 0.45) / kitList.length) * 100)
        : 0;

    return res.status(200).json({
      chapters_count: (chapters.data || []).length,
      bookmarked_count: (chapters.data || []).filter((c) => c.is_bookmarked).length,
      contacts_count: (contacts.data || []).length,
      kit_total: kitList.length,
      kit_stocked: stockedCount,
      kit_readiness: readiness,
      logs_count: (logs.data || []).length,
      quiz_attempts: (scores.data || []).length,
      pledges_count: (notes.data || []).length,
    });
  } catch (err) {
    console.error('Summary API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
