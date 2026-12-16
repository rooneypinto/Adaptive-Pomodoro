import { Brain, CornerDownLeft, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';

interface ParkingLotModalProps {
  open: boolean;
  focusTrigger?: number;
  shortcutHint?: string;
  onClose: () => void;
  onCapture: (text: string) => void;
}

export function ParkingLotModal({
  open,
  focusTrigger = 0,
  shortcutHint,
  onClose,
  onCapture,
}: ParkingLotModalProps) {
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wasOpenRef = useRef(false);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setValue('');
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;

    let timerId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      focusInput();
      timerId = window.setTimeout(() => {
        focusInput();
      }, 40);
    });

    window.addEventListener('focus', focusInput);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      window.removeEventListener('focus', focusInput);
    };
  }, [open, focusTrigger, focusInput]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onCapture(value);
    setValue('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[18vh] px-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.parkingTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-slate-900/95 border border-sky-400/30 shadow-2xl shadow-slate-950/70 p-4 space-y-3"
      >
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-sky-300 font-medium">
            <Brain className="w-3.5 h-3.5" />
            {t.parkingTitle}
            {shortcutHint && (
              <kbd className="ml-1 px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700/70 text-[10px] font-mono text-slate-300">
                {shortcutHint}
              </kbd>
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <input
          ref={inputRef}
          type="text"
          data-testid="parking-lot-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t.parkingPlaceholder}
          className="w-full bg-slate-950/70 border border-slate-700/60 focus:border-sky-400/60 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />

        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>{t.parkingHint}</span>
          <button
            type="submit"
            disabled={!value.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-400/20 hover:bg-sky-400/30 disabled:opacity-40 border border-sky-400/40 text-sky-100 font-medium cursor-pointer"
          >
            {t.parkingSave} <CornerDownLeft className="w-3 h-3" />
          </button>
        </div>
      </form>
    </div>
  );
}
