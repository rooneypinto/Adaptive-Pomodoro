import { Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';

interface BreathingGuideProps {
  durationSeconds?: number;
  onComplete?: () => void;
}

type BreathPhase = 'inspire' | 'segure' | 'expire';

const CYCLE_LENGTH = 14; // 4 + 4 + 6 = 14s

export function BreathingGuide({
  durationSeconds = 60,
  onComplete,
}: BreathingGuideProps) {
  const { t } = useI18n();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= durationSeconds) {
          setRunning(false);
          onComplete?.();
          return durationSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, durationSeconds, onComplete]);

  const phases: { phase: BreathPhase; label: string; seconds: number }[] = [
    { phase: 'inspire', label: t.breathInspire, seconds: 4 },
    { phase: 'segure', label: t.breathHold, seconds: 4 },
    { phase: 'expire', label: t.breathExpire, seconds: 6 },
  ];

  const cyclePos = elapsed % CYCLE_LENGTH;
  let current = phases[0];
  let phaseElapsed = cyclePos;
  if (cyclePos >= 4 && cyclePos < 8) {
    current = phases[1];
    phaseElapsed = cyclePos - 4;
  } else if (cyclePos >= 8) {
    current = phases[2];
    phaseElapsed = cyclePos - 8;
  }

  const remainingTotal = Math.max(0, durationSeconds - elapsed);
  const finished = elapsed >= durationSeconds;

  const orbScaleClass = !running
    ? 'scale-90 opacity-75'
    : current.phase === 'inspire'
      ? 'scale-115 opacity-100'
      : current.phase === 'segure'
        ? 'scale-115 opacity-95'
        : 'scale-80 opacity-70';

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div
          className={`w-24 h-24 rounded-full bg-amber-300/20 border border-amber-300/50 transition-all duration-[3500ms] ease-in-out flex items-center justify-center ${orbScaleClass}`}
        >
          <div className="w-12 h-12 rounded-full bg-amber-300/30 blur-sm" />
        </div>
        <span className="absolute font-timer text-sm text-amber-100 font-medium">
          {finished ? t.breathDone : `${remainingTotal}s`}
        </span>
      </div>

      <p className="text-xs font-medium text-amber-200/90 min-h-[1.25rem]">
        {finished
          ? t.breathDoneMsg
          : running
            ? `${current.label} (${current.seconds - phaseElapsed}s)`
            : t.breathIdleMsg}
      </p>

      <div className="flex items-center gap-2">
        {!finished ? (
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-100 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {running
              ? t.breathPause
              : elapsed > 0
                ? t.breathContinue
                : t.breathStart}
          </button>
        ) : null}

        {elapsed > 0 && (
          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              setRunning(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-amber-200/70 hover:text-amber-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {t.breathReset}
          </button>
        )}
      </div>
    </div>
  );
}
