import React from 'react';
import { ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import type { Lang } from './types';

interface HeaderProps {
  t: I18nDict;
  lang: Lang;
  monthLabel: string;
  isCurrentMonth: boolean;
  hasActiveReminders: boolean;
  scrollProgress: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpToday: () => void;
  onOpenTour: () => void;
  onToggleLang: () => void;
  onOpenReminders: () => void;
  onOpenInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  monthLabel,
  isCurrentMonth,
  hasActiveReminders,
  scrollProgress,
  onPrevMonth,
  onNextMonth,
  onJumpToday,
  onOpenTour,
  onToggleLang,
  onOpenReminders,
  onOpenInstall,
}) => (
  <header className="mk-header sticky top-0 z-30 px-4 pt-3.5 pb-3 flex items-center justify-between gap-2">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-9 h-9 shrink-0 rounded-2xl shadow-sm overflow-hidden">
        <ManekiSVG pose="mini" />
      </div>
      <div className="min-w-0">
        <div className="text-[15px] font-extrabold tracking-tight text-espresso leading-tight truncate">{t.brand}</div>
        <div className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-white border border-sand/45 shadow-sm">
          <button type="button" onClick={onPrevMonth} className="text-espresso/70 hover:text-orange p-0.5 transition" aria-label="Previous month">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onJumpToday}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-espresso hover:text-orange tabular-nums px-0.5 transition"
            title={lang === 'en' ? 'Jump to current month' : 'กลับเดือนปัจจุบัน'}
          >
            <span className="whitespace-nowrap">{monthLabel}</span>
            {!isCurrentMonth && <span className="w-1.5 h-1.5 rounded-full bg-orange shrink-0" aria-hidden="true" />}
          </button>
          <button type="button" onClick={onNextMonth} className="text-espresso/70 hover:text-orange p-0.5 transition" aria-label="Next month">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div className="flex items-center gap-1.5 shrink-0">
      <button type="button" onClick={onOpenTour} className="mk-icon-btn w-9 h-9 rounded-full flex items-center justify-center text-espresso" aria-label="Guide">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 4" />
          <circle cx="12" cy="17" r=".8" fill="currentColor" />
        </svg>
      </button>

      <button type="button" onClick={onToggleLang} className="mk-icon-btn h-9 px-2.5 rounded-full text-xs font-extrabold text-espresso">
        {lang === 'th' ? 'EN' : 'TH'}
      </button>

      <button type="button" onClick={onOpenReminders} className="mk-icon-btn relative w-9 h-9 rounded-full flex items-center justify-center text-espresso" aria-label="Reminders">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {hasActiveReminders && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-matcha ring-2 ring-white" />}
      </button>

      <button
        type="button"
        onClick={onOpenInstall}
        aria-label="Install app"
        className="shimmer-btn h-9 w-9 sm:w-auto sm:px-3.5 rounded-full bg-espresso text-white flex items-center justify-center gap-1.5 text-xs font-bold shadow-md active:scale-95 transition shrink-0"
      >
        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span className="hidden sm:inline">{t.installBtn}</span>
      </button>
    </div>

    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-fill" style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }} />
    </div>
  </header>
);
