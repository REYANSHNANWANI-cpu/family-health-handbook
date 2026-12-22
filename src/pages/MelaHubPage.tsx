import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  MessageSquareHeart,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import type { GuestbookNote, QuizQuestion, QuizScore } from '../types';
import { useToast } from '../components/Toast';

export default function MelaHubPage() {
  const { showToast } = useToast();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [scores, setScores] = useState<QuizScore[]>([]);
  const [notes, setNotes] = useState<GuestbookNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quiz state
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [playerRole, setPlayerRole] = useState('Classmate');
  const [scoreSaved, setScoreSaved] = useState(false);
  const [savingScore, setSavingScore] = useState(false);

  // Guestbook form state
  const [noteFilter, setNoteFilter] = useState<'All' | 'pledge' | 'appreciation' | 'tip'>('All');
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('Classmate');
  const [noteType, setNoteType] = useState<'pledge' | 'appreciation' | 'tip'>('pledge');
  const [message, setMessage] = useState('');
  const [postingNote, setPostingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [quizRes, guestRes] = await Promise.all([api.getQuizData(), api.getGuestbook()]);
      setQuestions(quizRes.questions);
      setScores(quizRes.scores);
      setNotes(guestRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Koushal Mela hub.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === questions[currentQ]?.correct_index) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ((prev) => prev + 1);
      setSelectedOpt(null);
    } else {
      setQuizDone(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQ(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizDone(false);
    setScoreSaved(false);
    setPlayerName('');
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) {
      showToast('Please enter your name to join the leaderboard.', 'error');
      return;
    }
    setSavingScore(true);
    try {
      await api.submitQuizScore({
        player_name: playerName.trim(),
        role_tag: playerRole,
        score: quizScore,
        total_questions: questions.length,
      });
      setScoreSaved(true);
      showToast('Your score is now live on the Koushal Mela leaderboard!');
      const quizRes = await api.getQuizData();
      setScores(quizRes.scores);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save score.', 'error');
    } finally {
      setSavingScore(false);
    }
  };

  const handlePostNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) {
      setNoteError('Please enter both your name and a message.');
      return;
    }
    setPostingNote(true);
    setNoteError(null);
    try {
      await api.createGuestbookNote({
        author_name: authorName.trim(),
        role_tag: authorRole,
        note_type: noteType,
        message: message.trim(),
      });
      showToast('Thank you! Your entry is now live on the Koushal Mela wall.');
      setMessage('');
      const guestRes = await api.getGuestbook();
      setNotes(guestRes);
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Failed to post note.');
    } finally {
      setPostingNote(false);
    }
  };

  const handleLikeNote = async (note: GuestbookNote) => {
    try {
      await api.likeGuestbookNote(note.id);
      const guestRes = await api.getGuestbook();
      setNotes(guestRes);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add heart.', 'error');
    }
  };

  const activeQuestion = questions[currentQ];
  const filteredNotes = notes.filter((n) => noteFilter === 'All' || n.note_type === noteFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
      {/* Header */}
      <div className="space-y-3 border-b border-[#E0D8C9] pb-8 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
          <Sparkles className="w-4 h-4" />
          Interactive Classroom Showcase
        </div>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-tight">
          Koushal Mela Quiz & Pledge Wall
        </h1>
        <p className="text-sm sm:text-base text-[#4A6058]">
          Invite classmates, teachers, and parents to test their Family Health IQ on the live
          leaderboard, or sign a personal health pledge for the showcase wall.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex items-center justify-between gap-4 text-[#8F2D14]">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* QUIZ + LEADERBOARD */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-7 rounded-[2rem] bg-white border border-[#E0D8C9] p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2B6A5B]">
                Live Class Challenge
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#17312A]">
                Test Your Health IQ
              </h2>
            </div>
            {questions.length > 0 && !quizDone && (
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#E7EFEA] text-[#1F5445] tabular-nums">
                Q {currentQ + 1} / {questions.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className="h-56 rounded-2xl bg-[#F1ECE2] animate-pulse" />
          ) : questions.length === 0 ? (
            <div className="text-sm text-[#566C64]">No quiz questions loaded yet.</div>
          ) : quizDone ? (
            <div className="space-y-6 py-2">
              <div className="rounded-3xl bg-[#17312A] text-white p-7 text-center space-y-2">
                <Trophy className="w-10 h-10 text-[#F5C77E] mx-auto" />
                <div className="text-xs uppercase tracking-[0.16em] text-[#9EB8AC]">
                  Final Score
                </div>
                <div className="font-serif-display text-5xl font-semibold tabular-nums">
                  {quizScore} / {questions.length}
                </div>
                <p className="text-sm text-[#C8DBD2]">
                  {quizScore === questions.length
                    ? 'Outstanding! You are a certified Family Health Champion!'
                    : quizScore >= Math.ceil(questions.length * 0.7)
                      ? 'Great job! You know your home health essentials.'
                      : 'Nice try! Browse the handbook chapters and give it another go.'}
                </p>
              </div>

              {!scoreSaved ? (
                <form onSubmit={handleSaveScore} className="space-y-4">
                  <div className="text-sm font-semibold text-[#17312A]">
                    Add your score to the Koushal Mela leaderboard:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Your Name"
                      className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                    />
                    <select
                      value={playerRole}
                      onChange={(e) => setPlayerRole(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                    >
                      <option>Classmate</option>
                      <option>Teacher</option>
                      <option>Parent</option>
                      <option>Guest</option>
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={savingScore}
                      className="px-6 py-2.5 rounded-full bg-[#C86442] hover:bg-[#B25232] text-white text-sm font-semibold disabled:opacity-50"
                    >
                      {savingScore ? 'Saving…' : 'Post to Leaderboard'}
                    </button>
                    <button
                      type="button"
                      onClick={handleRestartQuiz}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#D8CEBC] text-[#17312A] text-sm font-semibold hover:bg-[#F1ECE2]"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Play Again
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#ECF4EC] border border-[#C6DFC8] rounded-2xl p-4">
                  <span className="text-sm font-semibold text-[#1F5C38]">
                    Score saved to the live leaderboard!
                  </span>
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17312A] text-white text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Take Quiz Again
                  </button>
                </div>
              )}
            </div>
          ) : (
            activeQuestion && (
              <div className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F1ECE2] text-[#4A6058]">
                    {activeQuestion.category}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FDF4E5] text-[#8C5B16]">
                    {activeQuestion.difficulty}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif-display font-semibold text-[#17312A] leading-snug">
                  {activeQuestion.question}
                </h3>

                <div className="space-y-3">
                  {activeQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOpt === idx;
                    const isCorrect = idx === activeQuestion.correct_index;
                    let cls =
                      'bg-[#FAF7F2] border-[#E0D8C9] text-[#17312A] hover:border-[#2B6A5B] hover:bg-[#E7EFEA]/60';
                    if (selectedOpt !== null) {
                      if (isCorrect) {
                        cls = 'bg-[#ECF4EC] border-[#2E7D4F] text-[#1B4D2F]';
                      } else if (isPicked && !isCorrect) {
                        cls = 'bg-[#FBECE7] border-[#C86442] text-[#8F2D14]';
                      } else {
                        cls = 'bg-[#FAF7F2] border-[#E5DEC9] text-[#7E8F88] opacity-70';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        disabled={selectedOpt !== null}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm sm:text-base font-medium flex items-center justify-between gap-3 transition-all ${cls}`}
                      >
                        <span>{opt}</span>
                        {selectedOpt !== null && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#2E7D4F] shrink-0" />
                        )}
                        {selectedOpt !== null && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[#C86442] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOpt !== null && (
                  <div className="rounded-2xl bg-[#E7EFEA] border border-[#C6D9CF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-sm text-[#17312A] leading-relaxed">
                      <strong>Why:</strong> {activeQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold shrink-0 transition-colors"
                    >
                      {currentQ < questions.length - 1 ? 'Next Question' : 'See My Score'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {/* Live Leaderboard */}
        <div className="lg:col-span-5 rounded-[2rem] bg-[#17312A] text-white p-6 sm:p-7 shadow-card-hover space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#C86442] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-serif-display text-xl font-semibold text-white">
                  Class Leaderboard
                </h2>
                <div className="text-xs text-[#9EB8AC]">Top Health IQ scores</div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#9EB8AC] tabular-nums">
              {scores.length} entries
            </span>
          </div>

          <div className="space-y-2.5 max-h-[26rem] overflow-y-auto pr-1">
            {scores.length === 0 ? (
              <div className="text-sm text-[#B8CCC3] py-6 text-center">
                Be the first to finish the quiz and claim #1!
              </div>
            ) : (
              scores.map((s, idx) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white/[0.08] border border-white/10 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-[#F5C77E] text-[#17312A]'
                          : idx === 1
                            ? 'bg-[#D7E0DC] text-[#17312A]'
                            : idx === 2
                              ? 'bg-[#D99B78] text-[#17312A]'
                              : 'bg-white/10 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {s.player_name}
                      </div>
                      <div className="text-[11px] text-[#9EB8AC]">{s.role_tag}</div>
                    </div>
                  </div>
                  <div className="font-mono text-base font-bold text-[#8EE0B6] tabular-nums shrink-0">
                    {s.score}/{s.total_questions}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* GUESTBOOK & HEALTH PLEDGE WALL */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#2B6A5B]">
              <MessageSquareHeart className="w-4 h-4" />
              Community Reflections
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#17312A]">
              Visitor Notes & Family Health Pledges
            </h2>
          </div>

          <div className="inline-flex bg-[#EFEAE0] rounded-full p-1 self-start">
            {(['All', 'pledge', 'tip', 'appreciation'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setNoteFilter(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                  noteFilter === t
                    ? 'bg-white text-[#17312A] shadow-sm'
                    : 'text-[#5A7068] hover:text-[#17312A]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Post Form */}
          <form
            onSubmit={handlePostNote}
            className="lg:col-span-4 rounded-3xl bg-white border border-[#E0D8C9] p-6 shadow-card space-y-4"
          >
            <h3 className="font-serif-display text-xl font-semibold text-[#17312A]">
              Sign the Koushal Mela wall
            </h3>
            {noteError && (
              <div className="text-xs font-medium text-[#9F3D20] bg-[#FBECE7] border border-[#F0C6B7] rounded-xl px-3 py-2">
                {noteError}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A6058]">Your Name *</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Aarav / Mrs. Sharma"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">I am a</label>
                <select
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                >
                  <option>Classmate</option>
                  <option>Teacher</option>
                  <option>Parent</option>
                  <option>Guest</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">Entry Type</label>
                <select
                  value={noteType}
                  onChange={(e) =>
                    setNoteType(e.target.value as 'pledge' | 'appreciation' | 'tip')
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                >
                  <option value="pledge">Health Pledge</option>
                  <option value="tip">Family Tip</option>
                  <option value="appreciation">Appreciation</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4A6058]">Message *</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a healthy habit pledge, feedback, or tip for families…"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B] resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={postingNote}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {postingNote ? 'Posting…' : 'Post to Wall'}
            </button>
          </form>

          {/* Notes Masonry Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-3xl bg-white border border-[#E0D8C9] p-5 shadow-card flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        note.note_type === 'pledge'
                          ? 'bg-[#E7EFEA] text-[#1F5445]'
                          : note.note_type === 'tip'
                            ? 'bg-[#FDF4E5] text-[#8C5B16]'
                            : 'bg-[#FBECE7] text-[#9F3D20]'
                      }`}
                    >
                      {note.note_type}
                    </span>
                    <span className="text-[11px] text-[#6D827A]">{note.role_tag}</span>
                  </div>
                  <p className="font-serif-display text-lg text-[#17312A] leading-relaxed">
                    “{note.message}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#17312A]">— {note.author_name}</span>
                  <button
                    type="button"
                    onClick={() => handleLikeNote(note)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#FBECE7] border border-[#E0D8C9] text-xs font-semibold text-[#9F3D20] transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span className="tabular-nums">{note.likes}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Credit Card */}
      <section className="rounded-[2rem] bg-[#E7EFEA] border border-[#C6D9CF] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2B6A5B]">
            About This Culminating Project
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#17312A]">
            Koushal Mela · Family Health Handbook
          </h3>
          <p className="text-sm text-[#3F5850] leading-relaxed">
            Designed and built to demonstrate practical health literacy alongside modern full-stack
            web engineering — connecting a warm editorial React interface to serverless API routes
            and a live PostgreSQL database.
          </p>
        </div>
        <div className="shrink-0 rounded-2xl bg-[#17312A] text-white px-6 py-4 text-center">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[#9EB8AC]">Created By</div>
          <div className="font-serif-display text-xl font-semibold mt-0.5">Reyansh Nanwani</div>
        </div>
      </section>
    </div>
  );
}
