import { Download, ExternalLink, Laptop, ShieldCheck, Smartphone, X } from 'lucide-react';

interface AppInfoModalProps {
  open: boolean;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  onClose: () => void;
}

export function AppInfoModal({
  open,
  canInstallPWA,
  onInstallPWA,
  onClose,
}: AppInfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="About Adaptive Pomodoro"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-sky-400/25 shadow-2xl p-5 space-y-4 text-left">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-teal-300 font-semibold">
              Adaptive Pomodoro • v1.0.0
            </p>
            <h2 className="text-base font-medium text-slate-100 mt-0.5">
              Energy &amp; Flow Copilot
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Free, open-source, and 100% local-first. Built to adapt to your energy, protect deep flow
          with silent overtime, and guide restorative ergonomic breaks—with zero tracking or ads.
        </p>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3 space-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-sky-200">
              <Laptop className="w-3.5 h-3.5" /> Desktop App
            </span>
            <p className="text-[11px] text-slate-400">
              Install via browser or build natively for macOS, Windows &amp; Linux with Tauri v2.
            </p>
          </div>
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/50 p-3 space-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-teal-200">
              <Smartphone className="w-3.5 h-3.5" /> Mobile &amp; Tablet
            </span>
            <p className="text-[11px] text-slate-400">
              Add to Home Screen or package natively for iOS &amp; Android via Capacitor.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-teal-950/30 border border-teal-400/20 px-3.5 py-2.5 flex items-center gap-2.5 text-[11px] text-teal-100/85">
          <ShieldCheck className="w-4 h-4 text-teal-300 shrink-0" />
          <span>
            Hearing-safe soft audio cues · Offline Web Audio nature synthesis · Local IndexedDB storage.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {canInstallPWA ? (
            <button
              type="button"
              onClick={onInstallPWA}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/45 text-teal-100 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Install on this device
            </button>
          ) : (
            <a
              href="/about.html"
              className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 hover:underline"
            >
              Overview &amp; Install Guide <ExternalLink className="w-3 h-3" />
            </a>
          )}

          <a
            href="https://github.com/rooneypinto/Pomodoro-Adaptativo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
          >
            GitHub <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
