import { Download, Laptop, Smartphone, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface InstallSheetModalProps {
  open: boolean;
  canInstallNative: boolean;
  onTriggerNativeInstall: () => void;
  onClose: () => void;
}

function getQuickPlatformTip(): { title: string; steps: string } {
  if (typeof navigator === 'undefined') {
    return {
      title: 'Install as App',
      steps: 'Use your browser menu → "Install app" or "Add to Home Screen".',
    };
  }
  const ua = navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/chrome|crios|edg|brave/.test(ua);
  const isMac = /macintosh|mac os x/.test(ua);

  if (isIOS) {
    return {
      title: 'iPhone & iPad (Safari)',
      steps: 'Tap the Share button (↑) at the bottom of Safari, then tap "Add to Home Screen".',
    };
  }
  if (isSafari && isMac) {
    return {
      title: 'macOS Safari',
      steps: 'Click File → "Add to Dock..." in the top macOS menu bar to pin Adaptive Pomodoro as a standalone app.',
    };
  }
  return {
    title: 'Desktop & Android Browser',
    steps: 'Click the Install icon (⊕) on the right side of your address bar, or open the browser menu (⋮) → "Install Adaptive Pomodoro".',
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

  const tip = getQuickPlatformTip();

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
      <div className="w-full max-w-sm rounded-2xl bg-slate-900/95 border border-teal-400/30 shadow-2xl p-5 space-y-4 text-left">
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

        {canInstallNative ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              Install Adaptive Pomodoro as a standalone offline app on this device in one click.
            </p>
            <button
              type="button"
              onClick={() => {
                onTriggerNativeInstall();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/50 text-teal-100 cursor-pointer"
            >
              <Download className="w-4 h-4" /> {t.installApp}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/65 border border-slate-700/50 p-3.5 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200">
                <Laptop className="w-3.5 h-3.5" />
                {tip.title}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {tip.steps}
              </p>
            </div>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              Works offline on computers, tablets &amp; smartphones.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
