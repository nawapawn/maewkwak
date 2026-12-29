import React, { useEffect, useRef, useState } from 'react';
import type { ToastMessage } from './types';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (val: T) => void;
  compact?: boolean;
  ariaLabel?: string;
}

export function CustomSelect<T extends string = string>({
  value,
  options,
  onChange,
  compact = false,
  ariaLabel,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={wrapRef} className={`mk-select-wrap ${compact ? 'compact' : ''} ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="mk-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <span className="truncate">{current?.label ?? ''}</span>
        <svg className="mk-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9.5l6 5.5 6-5.5" />
        </svg>
      </button>
      <div className="mk-select-menu" role="listbox">
        {options.map((opt) => {
          const isSel = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={isSel}
              className={`mk-select-option ${isSel ? 'selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange(opt.value);
                setOpen(false);
              }}
            >
              <span>{opt.label}</span>
              {isSel ? (
                <svg className="w-4 h-4 text-orange shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-sand/60" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface NumberStepperProps {
  id?: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export const NumberStepper: React.FC<NumberStepperProps> = ({
  id,
  value,
  onChange,
  min = 0,
  max = Infinity,
  step = 1,
  placeholder,
}) => {
  const nudge = (dir: -1 | 1) => {
    const next = Math.min(max, Math.max(min, Number(((Number(value) || 0) + dir * step).toFixed(2))));
    onChange(next);
  };

  return (
    <div className="mk-stepper">
      <button type="button" className="mk-step-btn" aria-label="Decrease" onClick={() => nudge(-1)}>
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
          <line x1="6" y1="12" x2="18" y2="12" />
        </svg>
      </button>
      <input
        id={id}
        type="number"
        min={min}
        max={Number.isFinite(max) ? max : undefined}
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          const n = parseFloat(e.target.value);
          onChange(Number.isFinite(n) ? n : 0);
        }}
        className="field w-full px-3 py-2 text-sm tabular-nums font-bold"
      />
      <button type="button" className="mk-step-btn" aria-label="Increase" onClick={() => nudge(1)}>
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
          <line x1="12" y1="6" x2="12" y2="18" />
          <line x1="6" y1="12" x2="18" y2="12" />
        </svg>
      </button>
    </div>
  );
};

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const ModalSheet: React.FC<ModalSheetProps> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 sheet-backdrop sheet-responsive flex items-end justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel w-full max-w-[460px] md:max-w-[500px] p-5 pb-8 space-y-4">
        <div className="sheet-handle w-10 h-1.5 rounded-full bg-sand/70 mx-auto" />
        {title && (
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-espresso">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-[#FFFDF7] border border-sand/50 flex items-center justify-center text-espresso"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  undoLabel: string;
  onUndo: (toast: ToastMessage) => void;
}> = ({ toasts, undoLabel, onUndo }) => (
  <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[80] w-[88%] max-w-[400px] space-y-2 pointer-events-none">
    {toasts.map((toast) => (
      <div
        key={toast.id}
        role="status"
        className="toast-pill pointer-events-auto bg-espresso text-sunny text-xs font-bold px-4 py-2.5 rounded-2xl shadow-lg text-center border border-sand/30"
      >
        <span>{toast.text}</span>
        {toast.undoSnapshot && (
          <button type="button" className="undo-btn" onClick={() => onUndo(toast)}>
            {undoLabel}
          </button>
        )}
      </div>
    ))}
  </div>
);
