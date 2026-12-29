import { useState } from 'react';
import { wakeLockSupported } from '../hooks/useWakeLock';
import { notificationsSupported, requestNotificationPermission } from '../services/notifications';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Globe,
  Keyboard,
  Minimize2,
  Orbit,
  Palette,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CUSTOM_DURATION_CHOICES } from '../domain/energyRules';
import type { LayoutMode } from '../domain/types';
import { useI18n } from '../i18n/I18nContext';
import { LOCALE_OPTIONS, type Locale } from '../i18n/translations';
import {
  APP_VERSION,
  DEFAULT_PARKING_LOT_SHORTCUT,
  PARKING_LOT_SHORTCUT_PRESETS,
  formatShortcutForDisplay,
  type AppUpdateInfo,
  type GlobalShortcutStatus,
  type PlatformOS,
  type UpdaterProgress,
} from '../services/desktopBridge';

const RELEASES_URL = 'https://github.com/rooneypinto/Adaptive-Pomodoro/releases';

export type MoodTheme = 'daylight' | 'dawn' | 'forest' | 'sunset' | 'ocean';

const MOOD_THEMES: { id: MoodTheme; swatch: string }[] = [
  { id: 'daylight', swatch: 'linear-gradient(135deg, #f8fafc, #bae6fd)' },
  { id: 'dawn', swatch: 'linear-gradient(135deg, #2b456d, #7dd3fc)' },
  { id: 'forest', swatch: 'linear-gradient(135deg, #1f4742, #6ee7b7)' },
  { id: 'sunset', swatch: 'linear-gradient(135deg, #563345, #fdba74)' },
  { id: 'ocean', swatch: 'linear-gradient(135deg, #121e30, #38bdf8)' },
];

interface SettingsPanelProps {
  layoutMode: LayoutMode;
  moodTheme: MoodTheme;
  customFocusMinutes: number;
  autoEnergyMode: boolean;
  soundEnabled: boolean;
  desktopMode?: boolean;
  desktopVersion?: string;
  desktopOs?: PlatformOS;
  shortcutStatus?: GlobalShortcutStatus;
  shortcutBusy?: boolean;
  updateInfo?: AppUpdateInfo | null;
  updateBusy?: boolean;
  updateProgress?: UpdaterProgress | null;
  restarting?: boolean;
  onSelectLayout: (mode: LayoutMode) => void;
  onSelectMoodTheme: (mood: MoodTheme) => void;
  onSelectCustomMinutes: (mins: number) => void;
  onToggleAutoEnergy: (enabled: boolean) => void;
  onToggleSound: () => void;
  notifyEnabled: boolean;
  onSetNotify: (enabled: boolean) => void;
  keepAwake: boolean;
  onToggleKeepAwake: () => void;
  onToggleGlobalShortcut?: (enabled: boolean) => void;
  onChangeGlobalShortcut?: (shortcut: string) => void;
  onCheckUpdate?: () => void;
  onInstallUpdate?: () => void;
}

const LAYOUT_MODES: { id: LayoutMode; icon: typeof Circle }[] = [
  { id: 'calm', icon: Circle },
  { id: 'jarvis', icon: Orbit },
  { id: 'zen', icon: Minimize2 },
];

export function SettingsPanel({
  layoutMode,
  moodTheme,
  customFocusMinutes,
  autoEnergyMode,
  soundEnabled,
  desktopMode = false,
  desktopVersion,
  desktopOs,
  shortcutStatus,
  shortcutBusy = false,
  updateInfo = null,
  updateBusy = false,
  updateProgress = null,
  restarting = false,
  onSelectLayout,
  onSelectMoodTheme,
  onSelectCustomMinutes,
  onToggleAutoEnergy,
  onToggleSound,
  notifyEnabled,
  onSetNotify,
  keepAwake,
  onToggleKeepAwake,
  onToggleGlobalShortcut,
  onChangeGlobalShortcut,
  onCheckUpdate,
  onInstallUpdate,
}: SettingsPanelProps) {
  const { locale, t, setLocale } = useI18n();
  const displayVersion = desktopVersion || APP_VERSION;
  const [notifyBlocked, setNotifyBlocked] = useState(false);
  // On only while the system still allows it.
  const notifyOn = notifyEnabled && notificationsSupported() && Notification.permission === 'granted';

  const toggleNotify = async () => {
    if (notifyOn) {
      onSetNotify(false);
      return;
    }
    const granted = await requestNotificationPermission();
    setNotifyBlocked(!granted);
    onSetNotify(granted);
  };
  const currentShortcut = shortcutStatus?.shortcut || DEFAULT_PARKING_LOT_SHORTCUT;
  const shortcutEnabled = shortcutStatus?.enabled ?? true;
  const shortcutRegistered = shortcutStatus?.registered ?? true;

  const progressPercent =
    updateProgress && updateProgress.total && updateProgress.total > 0
      ? Math.min(100, Math.round((updateProgress.downloaded / updateProgress.total) * 100))
      : null;

  return (
    <section className="w-full space-y-3.5 text-left py-1">
      {/* Mood & Color Atmosphere Picker */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <Palette className="w-3.5 h-3.5 text-sky-300" />
          <span>{t.moodThemeLabel}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {MOOD_THEMES.map(({ id, swatch }) => {
            const active = moodTheme === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`mood-${id}`}
                onClick={() => onSelectMoodTheme(id)}
                className={`flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl text-[10px] font-medium transition-all cursor-pointer border ${
                  active
                    ? 'bg-sky-400/20 border-sky-400/50 text-sky-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full border border-white/30 shadow-xs"
                  style={{ background: swatch }}
                  aria-hidden="true"
                />
                <span className="truncate max-w-full">{t.moodThemes[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout Selector */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-2.5">
        <span className="text-xs font-medium text-slate-200">
          {t.layoutLabel}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {LAYOUT_MODES.map(({ id, icon: Icon }) => {
            const active = layoutMode === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`layout-${id}`}
                onClick={() => onSelectLayout(id)}
                className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                  active
                    ? 'bg-sky-400/20 border-sky-400/45 text-sky-100'
                    : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.layouts[id]}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">{t.layoutHints[layoutMode]}</p>
      </div>

      {/* Language Selector */}
      <label className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <Globe className="w-3.5 h-3.5 text-sky-300" /> {t.languageLabel}
        </span>
        <select
          data-testid="language-select"
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
          className="rounded-xl bg-slate-900 border border-slate-700/60 px-2.5 py-1.5 text-xs text-slate-200 cursor-pointer"
        >
          {LOCALE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.name}
            </option>
          ))}
        </select>
      </label>

      {/* Standard Cycle Duration & Sound Cues */}
      <div className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300" />
            {t.focusDurationLabel}
          </span>
          <div className="flex items-center gap-1">
            {CUSTOM_DURATION_CHOICES.map((mins) => {
              const active = customFocusMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onSelectCustomMinutes(mins)}
                  className={`px-2 py-1 rounded-lg text-xs font-timer cursor-pointer ${
                    active
                      ? 'bg-sky-400/20 text-sky-100 border border-sky-400/40'
                      : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-teal-300 shrink-0" />
              {t.autoEnergyToggleLabel}
            </span>
            <p className="text-[11px] text-slate-400 leading-snug">
              {t.autoEnergyToggleDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoEnergyMode}
            data-testid="toggle-auto-energy"
            onClick={() => onToggleAutoEnergy(!autoEnergyMode)}
            className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              autoEnergyMode
                ? 'bg-teal-400/20 border-teal-400/50 text-teal-100'
                : 'bg-slate-900/70 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            {autoEnergyMode ? 'On' : 'Off'}
          </button>
        </div>

        <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-300">
            {t.soundCuesLabel}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label={t.soundCuesLabel}
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-teal-300" /> On
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" /> Off
              </>
            )}
          </button>
        </div>
        {notificationsSupported() && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-300">{t.notifyLabel}</span>
            <button
              type="button"
              role="switch"
              data-testid="notify-switch"
              aria-checked={notifyOn}
              aria-label={t.notifyLabel}
              onClick={() => void toggleNotify()}
              className="shrink-0 inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 cursor-pointer"
            >
              {notifyOn ? 'On' : 'Off'}
            </button>
          </div>
        )}
        {notifyBlocked && <p className="text-[11px] text-amber-300">{t.notifyBlocked}</p>}
        {wakeLockSupported() && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-300">{t.keepAwakeLabel}</span>
            <button
              type="button"
              role="switch"
              data-testid="awake-switch"
              aria-checked={keepAwake}
              aria-label={t.keepAwakeLabel}
              onClick={onToggleKeepAwake}
              className="shrink-0 inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 cursor-pointer"
            >
              {keepAwake ? 'On' : 'Off'}
            </button>
          </div>
        )}
      </div>

      {/* Desktop App & Updates (Tauri Desktop Only) */}
      {desktopMode && (
        <div
          data-testid="desktop-settings-card"
          className="rounded-2xl bg-slate-950/40 border border-slate-700/45 p-4 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              {t.desktopSectionTitle}
            </span>
            <span className="text-[11px] font-timer text-slate-400">
              v{displayVersion}
            </span>
          </div>

          {/* Global Shortcut Config */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                  <Keyboard className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t.globalShortcutLabel}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {t.globalShortcutDesc}
                </p>
              </div>
              <button
                type="button"
                data-testid="global-shortcut-toggle"
                disabled={shortcutBusy}
                onClick={() => onToggleGlobalShortcut?.(!shortcutEnabled)}
                aria-pressed={shortcutEnabled}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
                  shortcutEnabled
                    ? 'bg-teal-400/20 border-teal-400/45 text-teal-100'
                    : 'bg-slate-900/70 border-slate-700/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {shortcutEnabled ? t.globalShortcutActive : t.globalShortcutDisabled}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PARKING_LOT_SHORTCUT_PRESETS.map((preset) => {
                const active = currentShortcut === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={shortcutBusy}
                    onClick={() => onChangeGlobalShortcut?.(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-sky-400/20 border-sky-400/45 text-sky-100'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {formatShortcutForDisplay(preset, desktopOs)}
                  </button>
                );
              })}
            </div>

            {shortcutEnabled && !shortcutRegistered && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-400/35 px-3 py-2 text-[11px] text-amber-200"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-300" />
                <div className="space-y-0.5">
                  <p>{t.globalShortcutConflict}</p>
                  {shortcutStatus?.error && (
                    <p className="text-[10px] text-amber-300/80 break-all">
                      {shortcutStatus.error}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* App Auto-Updater */}
          <div className="space-y-2.5 pt-2.5 border-t border-slate-800/80">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-medium text-slate-200">
                  {t.appUpdatesLabel}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t.currentVersionLabel}: v{displayVersion}
                </div>
              </div>

              <button
                type="button"
                data-testid="check-updates-btn"
                disabled={updateBusy || restarting}
                onClick={() => onCheckUpdate?.()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/75 hover:bg-slate-800 border border-slate-700/60 text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${updateBusy && !updateProgress ? 'animate-spin text-sky-300' : ''}`}
                />
                <span>{updateBusy && !updateProgress ? t.checkingUpdates : t.checkUpdatesBtn}</span>
              </button>
            </div>

            {restarting && (
              <div className="rounded-xl bg-teal-400/15 border border-teal-400/40 px-3 py-2 text-xs text-teal-100 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-300" />
                <span>{t.restartingApp}</span>
              </div>
            )}

            {!restarting && updateBusy && updateProgress && (
              <div className="space-y-1.5 rounded-xl bg-slate-900/70 border border-slate-700/60 p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>{t.downloadingUpdate}</span>
                  <span className="font-timer text-sky-300">
                    {progressPercent !== null
                      ? `${progressPercent}%`
                      : `${(updateProgress.downloaded / (1024 * 1024)).toFixed(1)} MB`}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-400 transition-all duration-200"
                    style={{ width: `${progressPercent ?? 45}%` }}
                  />
                </div>
              </div>
            )}

            {!restarting && updateInfo?.status === 'available' && (
              <div className="rounded-xl bg-teal-400/10 border border-teal-400/35 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-teal-100">
                    {t.updateAvailableLabel}: v{updateInfo.latestVersion}
                  </span>
                  {updateInfo.date && (
                    <span className="text-[10px] text-slate-400">
                      {updateInfo.date.slice(0, 10)}
                    </span>
                  )}
                </div>
                {updateInfo.notes && (
                  <p className="text-[11px] text-slate-300 whitespace-pre-line max-h-24 overflow-y-auto leading-relaxed">
                    {updateInfo.notes}
                  </p>
                )}
                <button
                  type="button"
                  data-testid="install-update-btn"
                  disabled={updateBusy}
                  onClick={() => onInstallUpdate?.()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/45 text-teal-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadRestartBtn}</span>
                </button>
              </div>
            )}

            {!restarting && updateInfo?.status === 'up-to-date' && (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-teal-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.upToDateLabel}</span>
              </div>
            )}

            {!restarting &&
              (updateInfo?.status === 'unconfigured' ||
                updateInfo?.status === 'unavailable' ||
                updateInfo?.status === 'error') && (
                <div className="rounded-xl bg-slate-900/60 border border-slate-800 px-3 py-2 space-y-1 text-[11px] text-slate-400">
                  <p>
                    {updateInfo.status === 'error'
                      ? t.updaterCheckError
                      : t.updaterUnconfigured}
                  </p>
                  {updateInfo.status === 'error' && updateInfo.error && (
                    <p className="text-[10px] text-slate-500 break-all">
                      {updateInfo.error}
                    </p>
                  )}
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 hover:underline"
                  >
                    {t.openReleasesLink} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
          </div>
        </div>
      )}

      {/* Install & About */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        {desktopMode ? (
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 hover:underline"
          >
            {t.openReleasesLink} <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <a
            href="./about.html"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 hover:underline"
          >
            Overview &amp; Install <ExternalLink className="w-3 h-3" />
          </a>
        )}
        <span className="text-[11px] text-slate-500">v{displayVersion} • Local-First</span>
      </div>
    </section>
  );
}
