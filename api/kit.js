import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { section, status } = req.query || {};
      let query = supabase
        .from('kit_items')
        .select('*')
        .order('essential', { ascending: false })
        .order('section', { ascending: true })
        .order('id', { ascending: true });

      if (section && section !== 'All') {
        query = query.eq('section', section);
      }
      if (status && status !== 'All') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { name, section, quantity, unit, status, expiry_date, usage_note, essential } = req.body || {};
      if (!name?.trim() || !section?.trim()) {
        return res.status(400).json({ error: 'Item name and section are required.' });
      }
      const { data, error } = await supabase
        .from('kit_items')
        .insert({
          name: name.trim(),
          section: section.trim(),
          quantity: Math.max(0, Number(quantity) || 1),
          unit: unit?.trim() || 'pcs',
          status: ['stocked', 'low', 'missing'].includes(status) ? status : 'stocked',
          expiry_date: expiry_date?.trim() || null,
          usage_note: usage_note?.trim() || null,
          essential: essential !== undefined ? Boolean(essential) : true,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, name, section, quantity, unit, status, expiry_date, usage_note, essential } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Kit item id is required.' });
      }
      const payload = {};
      if (name !== undefined) payload.name = String(name).trim();
      if (section !== undefined) payload.section = String(section).trim();
      if (quantity !== undefined) payload.quantity = Math.max(0, Number(quantity) || 0);
      if (unit !== undefined) payload.unit = String(unit).trim();
      if (status !== undefined && ['stocked', 'low', 'missing'].includes(status)) payload.status = status;
      if (expiry_date !== undefined) payload.expiry_date = expiry_date ? String(expiry_date).trim() : null;
      if (usage_note !== undefined) payload.usage_note = usage_note ? String(usage_note).trim() : null;
      if (essential !== undefined) payload.essential = Boolean(essential);

      const { data, error } = await supabase
        .from('kit_items')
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
        return res.status(400).json({ error: 'Kit item id is required.' });
      }
      const { error } = await supabase.from('kit_items').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Kit API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
