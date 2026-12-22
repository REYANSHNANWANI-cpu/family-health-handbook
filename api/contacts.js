import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { role } = req.query || {};
      let query = supabase
        .from('emergency_contacts')
        .select('*')
        .order('is_primary', { ascending: false })
        .order('id', { ascending: true });

      if (role && role !== 'All') {
        query = query.eq('role', role);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { name, role, phone, alt_phone, address, hours, notes, is_primary } = req.body || {};
      if (!name?.trim() || !phone?.trim() || !role?.trim()) {
        return res.status(400).json({ error: 'Name, role, and phone number are required.' });
      }
      const { data, error } = await supabase
        .from('emergency_contacts')
        .insert({
          name: name.trim(),
          role: role.trim(),
          phone: phone.trim(),
          alt_phone: alt_phone?.trim() || null,
          address: address?.trim() || null,
          hours: hours?.trim() || null,
          notes: notes?.trim() || null,
          is_primary: Boolean(is_primary),
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, name, role, phone, alt_phone, address, hours, notes, is_primary } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Contact id is required.' });
      }
      const payload = {};
      if (name !== undefined) payload.name = String(name).trim();
      if (role !== undefined) payload.role = String(role).trim();
      if (phone !== undefined) payload.phone = String(phone).trim();
      if (alt_phone !== undefined) payload.alt_phone = alt_phone ? String(alt_phone).trim() : null;
      if (address !== undefined) payload.address = address ? String(address).trim() : null;
      if (hours !== undefined) payload.hours = hours ? String(hours).trim() : null;
      if (notes !== undefined) payload.notes = notes ? String(notes).trim() : null;
      if (is_primary !== undefined) payload.is_primary = Boolean(is_primary);

      const { data, error } = await supabase
        .from('emergency_contacts')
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
        return res.status(400).json({ error: 'Contact id is required.' });
      }
      const { error } = await supabase.from('emergency_contacts').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Contacts API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
