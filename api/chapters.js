import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { slug, category, search, bookmarked } = req.query || {};

      if (slug) {
        const { data, error } = await supabase
          .from('handbook_chapters')
          .select('*')
          .eq('slug', slug)
          .single();
        if (error) {
          if (error.code === 'PGRST116') {
            return res.status(404).json({ error: 'Chapter not found' });
          }
          throw error;
        }
        return res.status(200).json(data);
      }

      let query = supabase
        .from('handbook_chapters')
        .select('*')
        .order('chapter_number', { ascending: true });

      if (category && category !== 'All') {
        query = query.eq('category', category);
      }
      if (bookmarked === 'true') {
        query = query.eq('is_bookmarked', true);
      }

      const { data, error } = await query;
      if (error) throw error;

      let results = data || [];
      if (search && String(search).trim()) {
        const q = String(search).trim().toLowerCase();
        results = results.filter((ch) => {
          const haystack = [
            ch.title,
            ch.subtitle,
            ch.category,
            ch.summary,
            JSON.stringify(ch.steps || []),
            JSON.stringify(ch.red_flags || []),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        });
      }

      return res.status(200).json(results);
    }

    if (req.method === 'PUT') {
      const { id, is_bookmarked, increment_view } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Chapter id is required' });
      }

      if (increment_view) {
        const { data: current, error: fetchErr } = await supabase
          .from('handbook_chapters')
          .select('views_count')
          .eq('id', id)
          .single();
        if (fetchErr) throw fetchErr;
        const { data, error } = await supabase
          .from('handbook_chapters')
          .update({ views_count: (current?.views_count || 0) + 1 })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      if (typeof is_bookmarked === 'boolean') {
        const { data, error } = await supabase
          .from('handbook_chapters')
          .update({ is_bookmarked })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      return res.status(400).json({ error: 'No valid update field provided' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Chapters API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
