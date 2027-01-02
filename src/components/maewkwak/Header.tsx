import React from 'react';
import { ManekiSVG } from './icons';
import type { I18nDict } from './i18n';
import type { Lang } from './types';

interface HeaderProps {
  t: I18nDict;
  lang: Lang;
  shortDateLabel: string;
  showDateInHeader: boolean;
  isCurrentMonth: boolean;
  hasActiveReminders: boolean;
  scrollProgress: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenCalendar: () => void;
  onOpenTour: () => void;
  onOpenReminders: () => void;
  onOpenInstall: () => void;
}

const SHOW_INSTALL_BTN = false;

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  shortDateLabel,
  showDateInHeader,
  isCurrentMonth,
  hasActiveReminders,
  scrollProgress,
  onPrevMonth,
  onNextMonth,
  onOpenCalendar,
  onOpenTour,
  onOpenReminders,
  onOpenInstall,
}) => (
  <header className="mk-header sticky top-0 z-30 px-3 sm:px-4 py-2">
    <div className="flex items-center justify-between gap-2">
      {/* Left: Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 shrink-0 rounded-xl shadow-sm overflow-hidden">
          <ManekiSVG pose="mini" />
        </div>
        <div className="text-[14px] sm:text-[15px] font-extrabold tracking-tight text-espresso leading-tight whitespace-nowrap">
          {t.brand}
        </div>
      </div>

      {/* Center: Compact Date on non-Home tabs */}
      {showDateInHeader && (
        <div className="flex items-center justify-center gap-0.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onPrevMonth}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-espresso/65 hover:text-espresso hover:bg-sand/25 active:scale-90 transition"
            aria-label="Previous month"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="min-h-[32px] px-1.5 inline-flex items-center gap-1.5 active:scale-95 transition"
            aria-label={lang === 'en' ? 'Open calendar picker' : 'เปิดปฏิทินเลือกวันที่ เดือน ปี'}
          >
            <span className="text-sm font-extrabold tracking-tight text-espresso tabular-nums whitespace-nowrap">
              {shortDateLabel}
            </span>
            {!isCurrentMonth && <span className="w-1.5 h-1.5 rounded-full bg-orange shrink-0" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full text-espresso/65 hover:text-espresso hover:bg-sand/25 active:scale-90 transition"
            aria-label="Next month"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* Right: Utility Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button type="button" onClick={onOpenTour} className="mk-icon-btn w-8 h-8 rounded-full flex items-center justify-center text-espresso" aria-label="Guide">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 4" />
            <circle cx="12" cy="17" r=".8" fill="currentColor" />
          </svg>
        </button>

        <button type="button" onClick={onOpenReminders} className="mk-icon-btn relative w-8 h-8 rounded-full flex items-center justify-center text-espresso" aria-label="Reminders">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          {hasActiveReminders && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-matcha ring-2 ring-white" />}
        </button>

        {SHOW_INSTALL_BTN && (
          <button
            type="button"
            onClick={onOpenInstall}
            aria-label="Install app"
            className="shimmer-btn h-8 w-8 sm:w-auto sm:px-3 rounded-full bg-espresso text-white flex items-center justify-center gap-1.5 text-xs font-bold shadow-md active:scale-95 transition shrink-0"
          >
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span className="hidden sm:inline">{t.installBtn}</span>
          </button>
        )}
      </div>
    </div>

    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-fill" style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }} />
    </div>
  </header>
);
