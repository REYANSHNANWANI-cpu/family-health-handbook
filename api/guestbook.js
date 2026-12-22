import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { note_type } = req.query || {};
      let query = supabase
        .from('guestbook_notes')
        .select('*')
        .order('likes', { ascending: false })
        .order('id', { ascending: false });

      if (note_type && note_type !== 'All') {
        query = query.eq('note_type', note_type);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { author_name, role_tag, note_type, message } = req.body || {};
      if (!author_name?.trim() || !message?.trim()) {
        return res.status(400).json({ error: 'Your name and message are required.' });
      }
      const { data, error } = await supabase
        .from('guestbook_notes')
        .insert({
          author_name: author_name.trim().slice(0, 60),
          role_tag: role_tag?.trim() || 'Classmate',
          note_type: ['pledge', 'appreciation', 'tip'].includes(note_type) ? note_type : 'pledge',
          message: message.trim().slice(0, 320),
          likes: 0,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Note id is required.' });
      }
      const { data: current, error: fetchErr } = await supabase
        .from('guestbook_notes')
        .select('likes')
        .eq('id', id)
        .single();
      if (fetchErr) throw fetchErr;
      const { data, error } = await supabase
        .from('guestbook_notes')
        .update({ likes: (current?.likes || 0) + 1 })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const id = req.body?.id || req.query?.id;
      if (!id) {
        return res.status(400).json({ error: 'Note id is required.' });
      }
      const { error } = await supabase.from('guestbook_notes').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Guestbook API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
