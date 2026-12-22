import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { member, log_type } = req.query || {};
      let query = supabase
        .from('health_logs')
        .select('*')
        .order('logged_date', { ascending: false })
        .order('id', { ascending: false });

      if (member && member !== 'All') {
        query = query.eq('member_name', member);
      }
      if (log_type && log_type !== 'All') {
        query = query.eq('log_type', log_type);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { member_name, member_role, log_type, value_num, value_text, unit, notes, logged_date } = req.body || {};
      if (!member_name?.trim() || !log_type?.trim() || !value_text?.trim()) {
        return res.status(400).json({ error: 'Member name, log type, and entry value are required.' });
      }
      const { data, error } = await supabase
        .from('health_logs')
        .insert({
          member_name: member_name.trim(),
          member_role: member_role?.trim() || 'Family Member',
          log_type: log_type.trim(),
          value_num: value_num !== undefined && value_num !== '' && value_num !== null ? Number(value_num) : null,
          value_text: String(value_text).trim(),
          unit: unit?.trim() || null,
          notes: notes?.trim() || null,
          logged_date: logged_date?.trim() || new Date().toISOString().slice(0, 10),
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, member_name, member_role, log_type, value_num, value_text, unit, notes, logged_date } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Log id is required.' });
      }
      const payload = {};
      if (member_name !== undefined) payload.member_name = String(member_name).trim();
      if (member_role !== undefined) payload.member_role = String(member_role).trim();
      if (log_type !== undefined) payload.log_type = String(log_type).trim();
      if (value_num !== undefined) payload.value_num = value_num === '' || value_num === null ? null : Number(value_num);
      if (value_text !== undefined) payload.value_text = String(value_text).trim();
      if (unit !== undefined) payload.unit = unit ? String(unit).trim() : null;
      if (notes !== undefined) payload.notes = notes ? String(notes).trim() : null;
      if (logged_date !== undefined) payload.logged_date = String(logged_date).trim();

      const { data, error } = await supabase
        .from('health_logs')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const id = req.body?.id || req.query?.id;
      if (!id) {
        return res.status(400).json({ error: 'Log id is required.' });
      }
      const { error } = await supabase.from('health_logs').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Logs API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
