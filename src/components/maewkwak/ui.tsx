import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const viewportW = window.innerWidth;
      const gap = 6;
      const maxMenuH = 196;
      const spaceBelow = viewportH - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < 150 && spaceAbove > spaceBelow;
      const availableH = Math.max(104, Math.min(maxMenuH, openUpward ? spaceAbove - gap : spaceBelow - gap));

      const minW = Math.max(rect.width, 152);
      let left = compact ? rect.right - minW : rect.left;
      left = Math.max(12, Math.min(left, viewportW - minW - 12));

      setMenuStyle({
        position: 'fixed',
        left: `${left}px`,
        width: `${minW}px`,
        maxHeight: `${availableH}px`,
        ...(openUpward
          ? { bottom: `${viewportH - rect.top + gap}px`, top: 'auto' }
          : { top: `${rect.bottom + gap}px`, bottom: 'auto' }),
        zIndex: 90,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, compact]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        wrapRef.current &&
        !wrapRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value) || options[0];

  const menuNode =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            className="mk-select-menu mk-select-portal-open"
            role="listbox"
            style={menuStyle}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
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
                  <span className="truncate">{opt.label}</span>
                  {isSel ? (
                    <svg className="w-4 h-4 text-orange shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-sand/60 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={wrapRef} className={`mk-select-wrap ${compact ? 'compact' : ''} ${open ? 'open' : ''}`}>
      <button
        ref={triggerRef}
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
      {menuNode}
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
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const movedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setDragY(0);
      setIsDragging(false);
      startYRef.current = null;
      movedRef.current = false;
    }
  }, [open]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    startYRef.current = e.clientY;
    movedRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (startYRef.current === null) return;
    const delta = e.clientY - startYRef.current;
    if (Math.abs(delta) > 6) movedRef.current = true;
    if (delta > 0) setDragY(delta);
  };

  const handlePointerUp = () => {
    if (startYRef.current === null) return;
    const shouldClose = !movedRef.current || dragY > 56;
    startYRef.current = null;
    setIsDragging(false);
    if (shouldClose) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 sheet-backdrop sheet-responsive flex items-end justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sheet-panel w-full max-w-[460px] md:max-w-[500px] p-5 pb-8 space-y-4"
        style={
          dragY > 0
            ? {
                transform: `translateY(${dragY}px)`,
                transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                animation: 'none',
              }
            : undefined
        }
      >
        <div className="flex justify-center -mt-2">
          <button
            type="button"
            aria-label="Swipe or tap to close"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="sheet-handle-btn py-2 px-10 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing group focus:outline-none"
          >
            <span className="sheet-handle w-11 h-1.5 rounded-full bg-sand/75 group-hover:bg-orange/80 group-active:bg-orange transition-colors" />
          </button>
        </div>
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
  <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[80] flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-[360px]">
    {toasts.map((toast) => (
      <div
        key={toast.id}
        role="status"
        className="toast-pill pointer-events-auto inline-flex items-center gap-2 bg-espresso/95 text-sunny text-xs font-bold px-4 py-2 rounded-full shadow-lg text-center border border-sand/30"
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
