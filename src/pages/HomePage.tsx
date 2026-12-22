import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  BriefcaseMedical,
  ClipboardPlus,
  HeartHandshake,
  MonitorPlay,
  PhoneCall,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api } from '../lib/api';
import type { AppSummary, GuestbookNote, HandbookChapter } from '../types';
import { ChapterIcon, getCategoryStyle } from '../lib/icons';
import PresentationModal from '../components/PresentationModal';
import { CardSkeleton } from '../components/Skeletons';

const QUICK_SYMPTOMS = [
  { label: 'Minor Burn', query: 'burn' },
  { label: 'Fever Guide', query: 'fever' },
  { label: 'Balanced Plate', query: 'plate' },
  { label: 'Handwashing', query: 'hand' },
  { label: 'Stress & Breathing', query: 'breathing' },
  { label: 'Cuts & Scrapes', query: 'bleed' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<AppSummary | null>(null);
  const [chapters, setChapters] = useState<HandbookChapter[]>([]);
  const [notes, setNotes] = useState<GuestbookNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [presentOpen, setPresentOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sumData, chData, noteData] = await Promise.all([
        api.getSummary(),
        api.getChapters(),
        api.getGuestbook(),
      ]);
      setSummary(sumData);
      setChapters(chData);
      setNotes(noteData.slice(0, 3));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load handbook data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/handbook?q=${encodeURIComponent(q)}` : '/handbook');
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Editorial Hero */}
      <section className="relative pt-10 sm:pt-14 pb-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E7EFEA] border border-[#C6D9CF] text-[#1F5445] text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#C86442]" />
                KOUSHAL MELA · CULMINATING EVENT SHOWCASE
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl xl:text-[3.75rem] font-semibold leading-[1.06] tracking-tight text-[#17312A]">
                Your family’s warm, living{' '}
                <span className="italic text-[#2B6A5B]">Health Handbook.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4A6058] leading-relaxed max-w-xl">
                Built for everyday home care, classroom learning, and quick emergencies. Explore
                step-by-step first-aid guides, nutrition wisdom, an interactive medicine cabinet
                checklist, family wellness logs, and a live class quiz.
              </p>

              {/* Quick Finder Search */}
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 p-1.5 pl-4 rounded-full bg-white border border-[#D8CEBC] shadow-card max-w-xl focus-within:border-[#2B6A5B] focus-within:ring-2 focus-within:ring-[#2B6A5B]/15 transition-all"
              >
                <Search className="w-4.5 h-4.5 text-[#6D827A] shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Find guidance… e.g. fever, burns, sleep, hydration"
                  className="flex-1 bg-transparent text-sm sm:text-base text-[#17312A] placeholder:text-[#7E8F88] focus:outline-none min-w-0 py-1.5"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold transition-colors shrink-0"
                >
                  Search
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#6C7F78]">Quick find:</span>
                {QUICK_SYMPTOMS.map((item) => (
                  <Link
                    key={item.label}
                    to={`/handbook?q=${encodeURIComponent(item.query)}`}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-[#F1ECE2] hover:bg-[#E7EFEA] text-[#355249] border border-[#E0D8C9] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/handbook"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  Read Handbook
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => chapters.length > 0 && setPresentOpen(true)}
                  disabled={chapters.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#E7EFEA] border border-[#D8CEBC] text-[#17312A] text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  <MonitorPlay className="w-4 h-4 text-[#C86442]" />
                  Class Presentation Mode
                </button>
              </div>
            </motion.div>

            {/* Editorial Visual Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[2.25rem] overflow-hidden border border-[#DED5C5] shadow-card-hover aspect-[4/3] bg-[#EAE4D8]">
                <img
                  src="/images/hero-family.jpg"
                  alt="Healthy family preparing nutritious food together in a sunlit kitchen"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#122620]/65 via-[#122620]/10 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="bg-[#FAF7F2]/95 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/80 shadow-lg max-w-xs">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C86442]">
                      First-Aid Kit Readiness
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-serif-display text-3xl font-semibold text-[#17312A] tabular-nums">
                        {summary ? `${summary.kit_readiness}%` : '—'}
                      </span>
                      <span className="text-xs text-[#4A6058]">
                        {summary
                          ? `${summary.kit_stocked} of ${summary.kit_total} stocked`
                          : 'Loading kit status'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/contacts"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#C86442] text-white text-xs font-semibold shadow-lg hover:bg-[#B25232] transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Emergency: 112 / 108
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Database Stats Strip */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                label: 'Handbook Chapters',
                value: summary?.chapters_count ?? '—',
                sub: `${summary?.bookmarked_count ?? 0} bookmarked for class`,
                icon: BookOpen,
                to: '/handbook',
                tint: 'bg-[#E7EFEA] text-[#1F5445]',
              },
              {
                label: 'First-Aid Readiness',
                value: summary ? `${summary.kit_readiness}%` : '—',
                sub: `${summary?.kit_total ?? 0} essential items tracked`,
                icon: BriefcaseMedical,
                to: '/first-aid',
                tint: 'bg-[#FBECE7] text-[#9F3D20]',
              },
              {
                label: 'Family Log Entries',
                value: summary?.logs_count ?? '—',
                sub: 'Sleep, water, mood & vitals',
                icon: ClipboardPlus,
                to: '/tracker',
                tint: 'bg-[#E9F2F5] text-[#21596B]',
              },
              {
                label: 'Class Quiz & Pledges',
                value: summary ? summary.quiz_attempts + summary.pledges_count : '—',
                sub: `${summary?.pledges_count ?? 0} health pledges signed`,
                icon: Trophy,
                to: '/mela',
                tint: 'bg-[#FDF4E5] text-[#8C5B16]',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  to={stat.to}
                  className="group rounded-3xl bg-white border border-[#E0D8C9] p-5 sm:p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all"
                >
                  <div className={`w-10 h-10 rounded-2xl ${stat.tint} flex items-center justify-center mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#17312A] tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold text-[#17312A] mt-1">{stat.label}</div>
                  <div className="text-xs text-[#647870] mt-0.5">{stat.sub}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex flex-wrap items-center justify-between gap-4 text-[#8F2D14]">
            <div className="flex items-center gap-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold hover:bg-[#822E15]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Featured Chapters Grid */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
                Table of Contents
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#17312A]">
                Explore every chapter
              </h2>
            </div>
            <Link
              to="/handbook"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2B6A5B] hover:text-[#17312A] transition-colors"
            >
              Browse full library with filters
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {chapters.map((chapter) => {
                const catStyle = getCategoryStyle(chapter.category);
                return (
                  <Link
                    key={chapter.id}
                    to={`/handbook/${chapter.slug}`}
                    className="group flex flex-col rounded-3xl bg-white border border-[#E0D8C9] overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all"
                  >
                    <div className="relative h-40 overflow-hidden bg-[#EAE4D8]">
                      <img
                        src={chapter.image_url}
                        alt={chapter.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#17312A]/85 text-white backdrop-blur-sm">
                        CH {String(chapter.chapter_number).padStart(2, '0')}
                      </div>
                      {chapter.is_bookmarked && (
                        <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#C86442] text-white flex items-center justify-center shadow">
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col space-y-2.5">
                      <span
                        className={`self-start inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                      >
                        <ChapterIcon name={chapter.icon_name} className="w-3 h-3" />
                        {chapter.category}
                      </span>
                      <h3 className="font-serif-display text-lg font-semibold leading-snug text-[#17312A] group-hover:text-[#2B6A5B] transition-colors">
                        {chapter.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#566C64] line-clamp-2 flex-1">
                        {chapter.subtitle}
                      </p>
                      <div className="pt-2 flex items-center justify-between text-xs font-medium text-[#6B7F78] border-t border-[#F0EAE0]">
                        <span>{chapter.read_time}</span>
                        <span className="text-[#2B6A5B] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Read <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Tools Spotlight */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-[#17312A] text-[#FAF7F2] p-8 sm:p-12 overflow-hidden relative">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#2B6A5B]/30 blur-3xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C6B4]">
                <HeartHandshake className="w-4 h-4" />
                Live Database Tools
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold leading-tight text-white">
                More than a book — a practical toolkit for every household.
              </h2>
              <p className="text-sm sm:text-base text-[#C4D7CF] leading-relaxed">
                Every action saves directly to the live Supabase database — ideal for demonstrating
                real full-stack interactivity during Koushal Mela.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  title: 'Medicine Cabinet',
                  desc: 'Track stocked, low & missing supplies with expiry alerts.',
                  to: '/first-aid',
                  icon: BriefcaseMedical,
                  cta: 'Inspect Kit',
                },
                {
                  title: 'Family Wellness Log',
                  desc: 'Record water, sleep, mood & temperature checks with trends.',
                  to: '/tracker',
                  icon: ClipboardPlus,
                  cta: 'Open Logbook',
                },
                {
                  title: 'Class Quiz & Wall',
                  desc: 'Test classmates’ health IQ and collect live family pledges.',
                  to: '/mela',
                  icon: Trophy,
                  cta: 'Play Quiz',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.title}
                    to={card.to}
                    className="group rounded-3xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 p-5 flex flex-col justify-between gap-5 transition-all"
                  >
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#C86442] text-white flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif-display text-xl text-white font-semibold">
                        {card.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#C4D7CF]">{card.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5C6B4] group-hover:translate-x-0.5 transition-transform">
                      {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Koushal Mela Health Pledges Preview */}
      {notes.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2B6A5B]">
                  From Koushal Mela Visitors
                </div>
                <h2 className="font-serif-display text-3xl font-semibold text-[#17312A]">
                  Recent health pledges & reflections
                </h2>
              </div>
              <Link
                to="/mela"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E7EFEA] hover:bg-[#17312A] hover:text-white text-[#17312A] text-sm font-semibold transition-colors"
              >
                Add your pledge
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-3xl bg-white border border-[#E0D8C9] p-6 shadow-card flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F1ECE2] text-[#4A6058]">
                      {note.note_type === 'pledge'
                        ? 'Health Pledge'
                        : note.note_type === 'tip'
                          ? 'Family Tip'
                          : 'Appreciation'}
                    </span>
                    <p className="font-serif-display text-lg leading-relaxed text-[#17312A]">
                      “{note.message}”
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between text-xs text-[#647870]">
                    <span className="font-semibold text-[#17312A]">{note.author_name}</span>
                    <span>{note.role_tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {presentOpen && chapters.length > 0 && (
        <PresentationModal chapters={chapters} onClose={() => setPresentOpen(false)} />
      )}
    </div>
  );
}
