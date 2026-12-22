import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  MonitorPlay,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { HandbookChapter } from '../types';
import { ChapterIcon, getCategoryStyle } from '../lib/icons';
import { useToast } from '../components/Toast';
import { CardSkeleton } from '../components/Skeletons';
import PresentationModal from '../components/PresentationModal';

const CATEGORIES = [
  'All',
  'Nutrition',
  'First Aid',
  'Illness Care',
  'Hygiene & Sleep',
  'Mental Wellness',
  'Preventive Care',
  'Home Safety',
  'Active Living',
];

export default function HandbookPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [chapters, setChapters] = useState<HandbookChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('q') || '');
  const [presentOpen, setPresentOpen] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchChapters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getChapters({
        category,
        search: debouncedSearch || undefined,
        bookmarked: onlyBookmarked || undefined,
      });
      setChapters(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load handbook chapters.');
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, onlyBookmarked]);

  useEffect(() => {
    fetchChapters();
  }, [fetchChapters]);

  const handleToggleBookmark = async (e: React.MouseEvent, chapter: HandbookChapter) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.toggleBookmark(chapter.id, !chapter.is_bookmarked);
      showToast(
        chapter.is_bookmarked
          ? `Removed "${chapter.title}" from bookmarks.`
          : `Saved "${chapter.title}" to bookmarks.`
      );
      fetchChapters();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update bookmark.', 'error');
    }
  };

  const clearFilters = () => {
    setCategory('All');
    setOnlyBookmarked(false);
    setSearchInput('');
    setDebouncedSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E0D8C9] pb-8">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
            Family Health Handbook Library
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-tight">
            Practical chapters for everyday wellbeing
          </h1>
          <p className="text-sm sm:text-base text-[#4A6058]">
            Search across symptoms, nutrition guides, emergency steps, and family routines. Save
            chapters to your classroom bookmark list or launch projector-friendly presentation mode.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPresentIndex(0);
            setPresentOpen(true);
          }}
          disabled={chapters.length === 0}
          className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
        >
          <MonitorPlay className="w-4 h-4 text-[#F5C6B4]" />
          Present Chapters ({chapters.length})
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-[#D8CEBC] focus-within:border-[#2B6A5B] focus-within:ring-2 focus-within:ring-[#2B6A5B]/15 transition-all">
            <Search className="w-4.5 h-4.5 text-[#6D827A] shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search chapters, steps, or symptoms (e.g. fever, burn, water)…"
              className="flex-1 bg-transparent text-sm text-[#17312A] placeholder:text-[#7E8F88] focus:outline-none min-w-0"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
                className="p-1 text-[#6D827A] hover:text-[#17312A]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition-colors shrink-0 ${
              onlyBookmarked
                ? 'bg-[#C86442] text-white border-[#C86442]'
                : 'bg-white text-[#17312A] border-[#D8CEBC] hover:bg-[#FBECE7]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${onlyBookmarked ? 'fill-current' : ''}`} />
            Bookmarked Only
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                category === cat
                  ? 'bg-[#17312A] text-white border-[#17312A]'
                  : 'bg-white text-[#4A6058] border-[#E0D8C9] hover:border-[#2B6A5B] hover:text-[#17312A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex items-center justify-between gap-4 text-[#8F2D14]">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
          <button
            type="button"
            onClick={fetchChapters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Chapters Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : chapters.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-12 text-center space-y-4">
          <div className="font-serif-display text-2xl text-[#17312A]">No matching chapters</div>
          <p className="text-sm text-[#566C64] max-w-md mx-auto">
            Try clearing your search or switching category filters to see all Family Health Handbook
            chapters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-5 py-2.5 rounded-full bg-[#17312A] text-white text-sm font-semibold hover:bg-[#2B6A5B]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chapters.map((chapter, idx) => {
            const catStyle = getCategoryStyle(chapter.category);
            return (
              <Link
                key={chapter.id}
                to={`/handbook/${chapter.slug}`}
                className="group flex flex-col rounded-3xl bg-white border border-[#E0D8C9] overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all"
              >
                <div className="relative h-48 overflow-hidden bg-[#EAE4D8]">
                  <img
                    src={chapter.image_url}
                    alt={chapter.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3.5 left-3.5 font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#17312A]/85 text-white backdrop-blur-sm">
                    Chapter {String(chapter.chapter_number).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleToggleBookmark(e, chapter)}
                    className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors shadow-sm ${
                      chapter.is_bookmarked
                        ? 'bg-[#C86442] text-white'
                        : 'bg-white/90 text-[#17312A] hover:bg-white'
                    }`}
                    aria-label={chapter.is_bookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                  >
                    <Bookmark className={`w-4 h-4 ${chapter.is_bookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                    >
                      <ChapterIcon name={chapter.icon_name} className="w-3.5 h-3.5" />
                      {chapter.category}
                    </span>
                    <span className="text-[11px] font-medium text-[#6C7F78]">
                      {chapter.read_time}
                    </span>
                  </div>

                  <h2 className="font-serif-display text-xl font-semibold text-[#17312A] group-hover:text-[#2B6A5B] transition-colors leading-snug">
                    {chapter.title}
                  </h2>
                  <p className="text-sm text-[#4F655D] leading-relaxed line-clamp-2 flex-1">
                    {chapter.summary}
                  </p>

                  <div className="pt-4 mt-auto border-t border-[#F0EAE0] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setPresentIndex(idx);
                        setPresentOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A6058] hover:text-[#C86442] transition-colors"
                    >
                      <MonitorPlay className="w-3.5 h-3.5" />
                      Slide View
                    </button>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B6A5B] group-hover:translate-x-0.5 transition-transform">
                      Open Chapter <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {presentOpen && chapters.length > 0 && (
        <PresentationModal
          chapters={chapters}
          initialIndex={presentIndex}
          onClose={() => setPresentOpen(false)}
        />
      )}
    </div>
  );
}
