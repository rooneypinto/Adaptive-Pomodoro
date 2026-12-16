import {
  Download,
  ExternalLink,
  Laptop,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { detectPlatformOS, type PlatformOS } from '../services/desktopBridge';

const RELEASES_URL =
  'https://github.com/rooneypinto/Adaptive-Pomodoro/releases/latest';

interface InstallSheetModalProps {
  open: boolean;
  canInstallNative: boolean;
  onTriggerNativeInstall: () => void;
  onClose: () => void;
}

function getDesktopDownloadMeta(os: PlatformOS): {
  label: string;
  badge: string;
  description: string;
} {
  switch (os) {
    case 'macos':
      return {
        label: 'Download for macOS (.dmg — Apple Signed)',
        badge: 'macOS Detected',
        description:
          'Native menu bar timer, Always-on-Top window & instant offline focus.',
      };
    case 'windows':
      return {
        label: 'Download for Windows (.exe / .msi)',
        badge: 'Windows Detected',
        description:
          'Native system tray timer, Always-on-Top window & instant offline focus.',
      };
    case 'linux':
      return {
        label: 'Download for Linux (.AppImage / .deb)',
        badge: 'Linux Detected',
        description:
          'Native desktop app with tray timer, Always-on-Top & offline focus.',
      };
    default:
      return {
        label: 'Download Desktop App (macOS · Windows · Linux)',
        badge: 'Desktop Releases',
        description:
          'Native macOS (.dmg), Windows (.exe / .msi), and Linux (.AppImage / .deb) installers.',
      };
  }
}

function getQuickPlatformTip(os: PlatformOS): { title: string; steps: string } {
  if (typeof navigator === 'undefined') {
    return {
      title: 'Browser Shortcut',
      steps: 'Use your browser menu → "Install app" or "Add to Home Screen".',
    };
  }
  const ua = navigator.userAgent.toLowerCase();
  const isSafari = /safari/.test(ua) && !/chrome|crios|edg|brave/.test(ua);

  if (os === 'ios') {
    return {
      title: 'iPhone & iPad (Safari)',
      steps:
        'Tap the Share button (↑) at the bottom of Safari, then tap "Add to Home Screen".',
    };
  }
  if (os === 'macos' && isSafari) {
    return {
      title: 'macOS Safari',
      steps:
        'Click File → "Add to Dock..." in the top macOS menu bar to pin Adaptive Pomodoro as a web app.',
    };
  }
  return {
    title: 'Browser & Mobile PWA',
    steps:
      'Click the Install icon (⊕) in your address bar, or open the browser menu (⋮) → "Install Adaptive Pomodoro" / "Add to Home Screen".',
  };
}

export function InstallSheetModal({
  open,
  canInstallNative,
  onTriggerNativeInstall,
  onClose,
}: InstallSheetModalProps) {
  const { t } = useI18n();
  if (!open) return null;

  const os = detectPlatformOS();
  const desktopMeta = getDesktopDownloadMeta(os);
  const tip = getQuickPlatformTip(os);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.installApp}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-teal-400/30 shadow-2xl p-5 space-y-4 text-left">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-teal-200">
            <Download className="w-4 h-4" />
            {t.installApp}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary: Standalone Desktop App */}
        <div className="rounded-xl bg-slate-800/70 border border-teal-400/30 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <Laptop className="w-3.5 h-3.5 text-teal-300" />
              Standalone Desktop App
            </span>
            <span className="px-2 py-0.5 rounded-full bg-teal-400/15 border border-teal-400/30 text-[10px] font-medium text-teal-200">
              {desktopMeta.badge}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {desktopMeta.description}
          </p>

          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="desktop-download-link"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/50 text-teal-100 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{desktopMeta.label}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
          </a>

          <p className="flex items-start gap-1.5 text-[11px] text-slate-400 leading-snug">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-teal-300/80" />
            <span>
              Local-first, open-source, SHA-256 verified GitHub Release.
              Homebrew Cask &amp; Microsoft Store ready.
            </span>
          </p>
        </div>

        {/* Secondary: Web & Mobile Fallback */}
        <div className="pt-1 border-t border-slate-800/90 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            <Smartphone className="w-3.5 h-3.5" />
            Web &amp; Mobile Fallback
          </div>

          {canInstallNative ? (
            <button
              type="button"
              onClick={() => {
                onTriggerNativeInstall();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-200 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Install Browser App (1-Click PWA)
            </button>
          ) : (
            <div className="rounded-xl bg-slate-950/50 border border-slate-800/80 p-3 space-y-1">
              <div className="text-xs font-medium text-sky-200">
                {tip.title}
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {tip.steps}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
