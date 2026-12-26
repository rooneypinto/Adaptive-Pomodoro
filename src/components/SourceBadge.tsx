import { useI18n } from '../i18n/I18nContext';

/** Tells the user whether a sound source works without a connection. */
export function SourceBadge({ online }: { online?: boolean }) {
  const { t } = useI18n();
  return (
    <span
      className={`px-1.5 py-0.5 rounded-full border text-[9px] font-medium whitespace-nowrap ${
        online
          ? 'border-amber-400/35 text-amber-200/90'
          : 'border-emerald-400/35 text-emerald-200/90'
      }`}
    >
      {online ? t.onlineBadge : t.offlineBadge}
    </span>
  );
}
