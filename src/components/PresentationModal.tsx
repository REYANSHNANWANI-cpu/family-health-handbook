import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MonitorPlay,
  X,
  XCircle,
} from 'lucide-react';
import type { HandbookChapter } from '../types';
import { ChapterIcon, getCategoryStyle } from '../lib/icons';

interface PresentationModalProps {
  chapters: HandbookChapter[];
  initialIndex?: number;
  onClose: () => void;
}

interface Slide {
  type: 'cover' | 'overview' | 'steps' | 'dosdonts' | 'redflags';
  chapter: HandbookChapter;
}

export default function PresentationModal({
  chapters,
  initialIndex = 0,
  onClose,
}: PresentationModalProps) {
  const slides = useMemo<Slide[]>(() => {
    const out: Slide[] = [];
    chapters.forEach((chapter) => {
      out.push({ type: 'cover', chapter });
      out.push({ type: 'overview', chapter });
      out.push({ type: 'steps', chapter });
      out.push({ type: 'dosdonts', chapter });
      if (chapter.red_flags && chapter.red_flags.length > 0) {
        out.push({ type: 'redflags', chapter });
      }
    });
    return out;
  }, [chapters]);

  const startSlide = useMemo(() => {
    if (initialIndex <= 0) return 0;
    const targetChapter = chapters[initialIndex];
    if (!targetChapter) return 0;
    const found = slides.findIndex((s) => s.chapter.id === targetChapter.id);
    return found >= 0 ? found : 0;
  }, [chapters, initialIndex, slides]);

  const [index, setIndex] = useState(startSlide);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setIndex((prev) => Math.min(slides.length - 1, prev + 1));
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, slides.length]);

  const current = slides[index];
  if (!current) return null;
  const { chapter, type } = current;
  const catStyle = getCategoryStyle(chapter.category);
  const progress = ((index + 1) / slides.length) * 100;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#122620] text-[#FAF7F2] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Classroom Presentation Mode"
    >
      {/* Top Control Bar */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C86442] text-white text-xs font-semibold uppercase tracking-wider shrink-0">
            <MonitorPlay className="w-3.5 h-3.5" />
            Class View
          </span>
          <span className="text-sm text-[#B8CCC3] truncate">
            Chapter {chapter.chapter_number}: {chapter.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs text-[#9DB5AB] tabular-nums">
            {index + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
          >
            <X className="w-4 h-4" />
            Exit
          </button>
        </div>
      </div>

      {/* Slide Progress */}
      <div className="h-1 bg-white/10 w-full">
        <div
          className="h-full bg-[#C86442] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Slide Content Stage */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-12 lg:px-20 py-8 sm:py-12 flex items-center justify-center">
        <div className="w-full max-w-6xl">
          {type === 'cover' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm px-3 py-1 rounded-full bg-white/10 text-[#E6DFD1]">
                    CHAPTER {String(chapter.chapter_number).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                  >
                    {chapter.category}
                  </span>
                </div>
                <h1 className="font-serif-display text-4xl sm:text-6xl font-semibold leading-[1.08] text-white">
                  {chapter.title}
                </h1>
                <p className="text-xl sm:text-2xl text-[#C8DBD2] leading-relaxed font-light">
                  {chapter.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-[#A5BEB3]">
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10">
                    <ChapterIcon name={chapter.icon_name} className="w-4 h-4 text-[#F3B097]" />
                    Best for: {chapter.age_focus}
                  </span>
                  <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10">
                    Kaushal Mela · Family Health Handbook
                  </span>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/15 shadow-2xl">
                  <img
                    src={chapter.image_url}
                    alt={chapter.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {type === 'overview' && (
            <div className="space-y-10">
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3B097]">
                  Key Takeaways & Metrics
                </div>
                <h2 className="font-serif-display text-3xl sm:text-5xl font-semibold text-white">
                  Why this matters for every family
                </h2>
                <p className="text-lg sm:text-xl text-[#C8DBD2] max-w-4xl leading-relaxed">
                  {chapter.summary}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(chapter.key_facts || []).map((fact, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl bg-white/[0.07] border border-white/12 p-7 space-y-3"
                  >
                    <div className="text-xs uppercase tracking-[0.14em] text-[#9EB8AC] font-semibold">
                      {fact.label}
                    </div>
                    <div className="font-serif-display text-4xl sm:text-5xl text-[#F5C6B4] font-semibold tabular-nums">
                      {fact.value}
                    </div>
                    <p className="text-base text-[#D3E2DB] leading-relaxed">{fact.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {type === 'steps' && (
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7BD1A5]">
                  Step-by-Step Family Action Guide
                </div>
                <h2 className="font-serif-display text-3xl sm:text-5xl font-semibold text-white">
                  {chapter.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(chapter.steps || []).map((step, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl bg-white/[0.07] border border-white/12 p-6 flex gap-4"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#2B6A5B] text-white font-mono font-bold text-lg flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-xl font-semibold text-white font-sans">
                        {step.title}
                      </h3>
                      <p className="text-base text-[#CFE0D8] leading-relaxed">
                        {step.description}
                      </p>
                      {step.tip && (
                        <p className="text-sm text-[#F5C6B4] pt-1">Tip: {step.tip}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {type === 'dosdonts' && (
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F3B097]">
                  Quick Comparison
                </div>
                <h2 className="font-serif-display text-3xl sm:text-5xl font-semibold text-white">
                  Healthy Habits: Do’s & Don’ts
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-3xl bg-[#1F4A3B]/60 border border-[#3E7C65] p-7 space-y-4">
                  <div className="flex items-center gap-2.5 text-xl font-semibold text-[#8EE0B6]">
                    <CheckCircle2 className="w-6 h-6" />
                    Always Do
                  </div>
                  <ul className="space-y-3">
                    {(chapter.do_items || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-lg text-white/95">
                        <span className="mt-2 w-2 h-2 rounded-full bg-[#7BD1A5] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl bg-[#4E2318]/65 border border-[#8E432F] p-7 space-y-4">
                  <div className="flex items-center gap-2.5 text-xl font-semibold text-[#FFC1B0]">
                    <XCircle className="w-6 h-6" />
                    Avoid Doing
                  </div>
                  <ul className="space-y-3">
                    {(chapter.dont_items || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-lg text-white/95">
                        <span className="mt-2 w-2 h-2 rounded-full bg-[#FF9A7D] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {type === 'redflags' && (
            <div className="max-w-4xl mx-auto rounded-[2rem] bg-[#521F14] border-2 border-[#C86442] p-8 sm:p-12 space-y-7 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#C86442] flex items-center justify-center">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFC5B4]">
                    Urgent Medical Alert
                  </div>
                  <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-white">
                    When to seek a doctor immediately
                  </h2>
                </div>
              </div>
              <ul className="space-y-4">
                {(chapter.red_flags || []).map((flag, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 text-xl text-[#FFF3EF] bg-black/20 rounded-2xl p-4"
                  >
                    <AlertTriangle className="w-5 h-5 text-[#FFB39B] shrink-0 mt-1" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 text-sm text-[#FFC5B4] flex flex-wrap items-center justify-between gap-2">
                <span>Call Emergency Services (112 / 108) if symptoms feel life-threatening.</span>
                <span className="font-semibold text-white">Kaushal Mela · Family Health Handbook</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed text-sm font-semibold transition-colors"
        >
          <ChevronLeft className="w-4.5 h-4.5" />
          Previous
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-[#9BB4A9]">
          Use <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">←</kbd>{' '}
          <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">→</kbd> arrow keys or{' '}
          <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono">Space</kbd> to navigate
        </div>

        <button
          type="button"
          onClick={() => setIndex((prev) => Math.min(slides.length - 1, prev + 1))}
          disabled={index === slides.length - 1}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C86442] hover:bg-[#B25232] disabled:opacity-35 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
        >
          Next Slide
          <ChevronRight className="w-4.5 h-4.5" />
        </button>
      </div>
    </div>
  );
}
