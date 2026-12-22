import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const [questionsRes, scoresRes] = await Promise.all([
        supabase.from('health_quizzes').select('*').order('id', { ascending: true }),
        supabase
          .from('quiz_scores')
          .select('*')
          .order('score', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (questionsRes.error) throw questionsRes.error;
      if (scoresRes.error) throw scoresRes.error;

      return res.status(200).json({
        questions: questionsRes.data || [],
        scores: scoresRes.data || [],
      });
    }

    if (req.method === 'POST') {
      const { player_name, role_tag, score, total_questions } = req.body || {};
      if (!player_name?.trim()) {
        return res.status(400).json({ error: 'Player name is required to save your score.' });
      }
      const { data, error } = await supabase
        .from('quiz_scores')
        .insert({
          player_name: player_name.trim().slice(0, 60),
          role_tag: role_tag?.trim() || 'Classmate',
          score: Number(score) || 0,
          total_questions: Number(total_questions) || 0,
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Quiz API error:', err);
    return res.status(500).json({ error: err.message });
  }
}
