import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  MonitorPlay,
  Printer,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import type { HandbookChapter } from '../types';
import { ChapterIcon, getCategoryStyle } from '../lib/icons';
import { useToast } from '../components/Toast';
import PresentationModal from '../components/PresentationModal';

export default function ChapterDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();

  const [chapter, setChapter] = useState<HandbookChapter | null>(null);
  const [allChapters, setAllChapters] = useState<HandbookChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [presentOpen, setPresentOpen] = useState(false);

  const loadChapter = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const [item, list] = await Promise.all([
        api.getChapterBySlug(slug),
        api.getChapters(),
      ]);
      setChapter(item);
      setAllChapters(list);
      // Increment views count quietly in background
      api.incrementChapterView(item.id).then((updated) => setChapter(updated)).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chapter not found.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadChapter();
  }, [loadChapter]);

  const handleToggleBookmark = async () => {
    if (!chapter) return;
    try {
      const updated = await api.toggleBookmark(chapter.id, !chapter.is_bookmarked);
      setChapter(updated);
      showToast(
        updated.is_bookmarked
          ? 'Chapter saved to your bookmarks.'
          : 'Chapter removed from bookmarks.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update bookmark.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 animate-pulse">
        <div className="h-5 w-32 bg-[#EAE4D8] rounded" />
        <div className="h-12 w-3/4 bg-[#E4DDD0] rounded-xl" />
        <div className="h-80 w-full bg-[#EAE4D8] rounded-3xl" />
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-[#C86442] mx-auto" />
        <h1 className="font-serif-display text-3xl text-[#17312A]">
          {error || 'Chapter not found'}
        </h1>
        <Link
          to="/handbook"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17312A] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Handbook
        </Link>
      </div>
    );
  }

  const catStyle = getCategoryStyle(chapter.category);
  const currentIdx = allChapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = currentIdx > 0 ? allChapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < allChapters.length - 1
      ? allChapters[currentIdx + 1]
      : null;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <Link
          to="/handbook"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A6058] hover:text-[#17312A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All Handbook Chapters
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPresentOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-xs font-semibold transition-colors"
          >
            <MonitorPlay className="w-3.5 h-3.5 text-[#F5C6B4]" />
            Present in Class
          </button>
          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition-colors ${
              chapter.is_bookmarked
                ? 'bg-[#C86442] text-white border-[#C86442]'
                : 'bg-white text-[#17312A] border-[#D8CEBC] hover:bg-[#FBECE7]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${chapter.is_bookmarked ? 'fill-current' : ''}`} />
            {chapter.is_bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#D8CEBC] text-[#17312A] hover:bg-[#F1ECE2] text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Chapter Header */}
      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#17312A] text-white">
            CHAPTER {String(chapter.chapter_number).padStart(2, '0')}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
          >
            <ChapterIcon name={chapter.icon_name} className="w-3.5 h-3.5" />
            {chapter.category}
          </span>
        </div>

        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-[1.08]">
          {chapter.title}
        </h1>
        <p className="text-lg sm:text-xl text-[#4A6058] leading-relaxed">{chapter.subtitle}</p>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#647870] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#2B6A5B]" />
            {chapter.read_time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#2B6A5B]" />
            Age Focus: {chapter.age_focus}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Eye className="w-4 h-4 text-[#2B6A5B]" />
            {chapter.views_count} reads
          </span>
        </div>

        <div className="rounded-[2rem] overflow-hidden border border-[#DED5C5] shadow-card aspect-[16/8] bg-[#EAE4D8] mt-4">
          <img
            src={chapter.image_url}
            alt={chapter.title}
            className="w-full h-full object-cover"
          />
        </div>
      </header>

      {/* Summary */}
      <section className="rounded-3xl bg-[#E7EFEA] border border-[#C6D9CF] p-6 sm:p-8 space-y-2">
        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2B6A5B]">
          At a Glance
        </div>
        <p className="text-base sm:text-lg leading-relaxed text-[#17312A] font-medium">
          {chapter.summary}
        </p>
      </section>

      {/* Key Facts */}
      {chapter.key_facts && chapter.key_facts.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {chapter.key_facts.map((fact, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-[#E0D8C9] p-6 shadow-card space-y-2"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#647870]">
                {fact.label}
              </div>
              <div className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2B6A5B] tabular-nums">
                {fact.value}
              </div>
              <p className="text-sm text-[#4A6058] leading-relaxed">{fact.detail}</p>
            </div>
          ))}
        </section>
      )}

      {/* Step-by-Step Guide */}
      <section className="space-y-5">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
            Actionable Protocol
          </div>
          <h2 className="font-serif-display text-3xl font-semibold text-[#17312A]">
            Step-by-step guide
          </h2>
        </div>

        <div className="space-y-4">
          {(chapter.steps || []).map((step, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-[#E0D8C9] p-5 sm:p-6 shadow-card flex gap-4 sm:gap-5"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#17312A] text-white font-mono font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="text-lg font-semibold text-[#17312A] font-sans">{step.title}</h3>
                <p className="text-sm sm:text-base text-[#4A6058] leading-relaxed">
                  {step.description}
                </p>
                {step.tip && (
                  <div className="mt-2 inline-block text-xs font-medium text-[#1F5445] bg-[#E7EFEA] border border-[#C6D9CF] rounded-xl px-3 py-1.5">
                    Family Tip: {step.tip}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Do's and Don'ts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#ECF4EC] border border-[#C6DFC8] p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-[#1F5C38]">
            <CheckCircle2 className="w-5 h-5" />
            Healthy Do’s
          </div>
          <ul className="space-y-3">
            {(chapter.do_items || []).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#1B3A29]">
                <span className="mt-2 w-2 h-2 rounded-full bg-[#2E7D4F] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-[#FBECE7] border border-[#F0C6B7] p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-[#9F3D20]">
            <XCircle className="w-5 h-5" />
            Important Don’ts
          </div>
          <ul className="space-y-3">
            {(chapter.dont_items || []).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#5C2312]">
                <span className="mt-2 w-2 h-2 rounded-full bg-[#C86442] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Red Flags / Urgent Care */}
      {chapter.red_flags && chapter.red_flags.length > 0 && (
        <section className="rounded-[2rem] bg-[#521F14] text-white border border-[#8E432F] p-7 sm:p-9 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C86442] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFC5B4]">
                Red Flag Warning Signs
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
                When to call a doctor immediately
              </h2>
            </div>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {chapter.red_flags.map((flag, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 bg-black/20 rounded-2xl p-4 text-sm text-[#FFF3EF]"
              >
                <AlertTriangle className="w-4 h-4 text-[#FFB39B] shrink-0 mt-0.5" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#FFC5B4] no-print">
            <span>Emergency Helpline: 112 · Ambulance: 108 / 102</span>
            <Link
              to="/contacts"
              className="underline font-semibold text-white hover:text-[#F5C6B4]"
            >
              Open Family Emergency Contacts →
            </Link>
          </div>
        </section>
      )}

      {/* Prev / Next Chapter Navigation */}
      <nav className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#E0D8C9] no-print">
        {prevChapter ? (
          <Link
            to={`/handbook/${prevChapter.slug}`}
            className="rounded-3xl bg-white border border-[#E0D8C9] p-5 hover:border-[#2B6A5B] transition-colors group"
          >
            <div className="text-xs font-semibold text-[#6C7F78] flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous Chapter
            </div>
            <div className="font-serif-display text-lg font-semibold text-[#17312A] group-hover:text-[#2B6A5B] mt-1">
              {prevChapter.title}
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextChapter && (
          <Link
            to={`/handbook/${nextChapter.slug}`}
            className="rounded-3xl bg-white border border-[#E0D8C9] p-5 hover:border-[#2B6A5B] transition-colors group sm:text-right"
          >
            <div className="text-xs font-semibold text-[#6C7F78] flex items-center sm:justify-end gap-1.5">
              Next Chapter
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="font-serif-display text-lg font-semibold text-[#17312A] group-hover:text-[#2B6A5B] mt-1">
              {nextChapter.title}
            </div>
          </Link>
        )}
      </nav>

      {presentOpen && allChapters.length > 0 && (
        <PresentationModal
          chapters={allChapters}
          initialIndex={currentIdx >= 0 ? currentIdx : 0}
          onClose={() => setPresentOpen(false)}
        />
      )}
    </article>
  );
}
