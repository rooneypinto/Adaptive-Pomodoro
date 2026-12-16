import type { ReactNode } from 'react';

interface JarvisOrbitalRingProps {
  /** 0..1 progress value */
  progress: number;
  variant: 'focus' | 'flow' | 'break';
  isPaused: boolean;
  telemetryTop?: string;
  telemetryBottom?: string;
  children: ReactNode;
}

const PALETTE = {
  focus: {
    primary: '#7dd3fc',
    secondary: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.16)',
    tick: 'rgba(125, 211, 252, 0.34)',
    track: 'rgba(125, 211, 252, 0.12)',
  },
  flow: {
    primary: '#5eead4',
    secondary: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.22)',
    tick: 'rgba(94, 234, 212, 0.40)',
    track: 'rgba(94, 234, 212, 0.14)',
  },
  break: {
    primary: '#fcd34d',
    secondary: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.18)',
    tick: 'rgba(252, 211, 77, 0.35)',
    track: 'rgba(252, 211, 77, 0.14)',
  },
};

const TICKS = Array.from({ length: 60 }, (_, i) => i);

/**
 * Peaceful Jarvis-inspired concentric holographic HUD core.
 * Uses serene cyan / bioluminescent teal / warm amber tones and smooth orbital motion.
 */
export function JarvisOrbitalRing({
  progress,
  variant,
  isPaused,
  telemetryTop,
  telemetryBottom,
  children,
}: JarvisOrbitalRingProps) {
  const colors = PALETTE[variant];
  const size = 296;
  const cx = size / 2;
  const cy = size / 2;

  const progressRadius = 104;
  const circumference = 2 * Math.PI * progressRadius;
  const clamped = Math.max(0, Math.min(1, progress));
  const strokeDashoffset = circumference * (1 - clamped);

  const pauseClass = isPaused ? 'hud-paused' : '';

  return (
    <div
      data-testid="jarvis-orbital-hud"
      className="relative flex items-center justify-center w-[296px] h-[296px] select-none"
    >
      {/* Soft peaceful radial core halo */}
      <div
        className={`absolute inset-7 rounded-full blur-2xl pointer-events-none hud-breathe ${pauseClass}`}
        style={{ backgroundColor: colors.glow }}
        aria-hidden="true"
      />

      {/* Corner HUD micro-telemetry */}
      {telemetryTop && (
        <span
          className="absolute -top-2 left-1/2 -translate-x-1/2 font-timer text-[10px] tracking-[0.22em] uppercase opacity-70 whitespace-nowrap"
          style={{ color: colors.primary }}
        >
          {telemetryTop}
        </span>
      )}

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter id={`hud-glow-${variant}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Layer 1: Outer 60-tick precision compass ring (slow CW) */}
        <g className={`hud-spin-slow ${pauseClass}`}>
          {TICKS.map((tick) => {
            const angle = (tick / 60) * 360;
            const isMajor = tick % 5 === 0;
            const r1 = isMajor ? 136 : 140;
            const r2 = 145;
            return (
              <line
                key={tick}
                x1={cx}
                y1={cy - r1}
                x2={cx}
                y2={cy - r2}
                stroke={colors.tick}
                strokeWidth={isMajor ? 1.5 : 0.9}
                strokeLinecap="round"
                transform={`rotate(${angle} ${cx} ${cy})`}
              />
            );
          })}
        </g>

        {/* Layer 2: Segmented holographic telemetry arcs (counter-rotating CCW) */}
        <g className={`hud-spin-reverse ${pauseClass}`}>
          <circle
            cx={cx}
            cy={cy}
            r={124}
            fill="none"
            stroke={colors.secondary}
            strokeOpacity={0.35}
            strokeWidth={2}
            strokeDasharray="68 42 24 38 92 48"
            strokeLinecap="round"
          />
          <circle
            cx={cx}
            cy={cy - 124}
            r={2.8}
            fill={colors.primary}
            opacity={0.85}
          />
          <circle
            cx={cx}
            cy={cy + 124}
            r={2.2}
            fill={colors.secondary}
            opacity={0.65}
          />
        </g>

        {/* Layer 3: Inner dashed harmonic ring (gentle CW) */}
        <g className={`hud-spin-inner ${pauseClass}`}>
          <circle
            cx={cx}
            cy={cy}
            r={88}
            fill="none"
            stroke={colors.primary}
            strokeOpacity={0.22}
            strokeWidth={1.1}
            strokeDasharray="4 9"
          />
        </g>

        {/* Layer 4: Live progress arc + glowing track */}
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy}
            r={progressRadius}
            fill="none"
            stroke={colors.track}
            strokeWidth={4.5}
          />
          <circle
            cx={cx}
            cy={cy}
            r={progressRadius}
            fill="none"
            stroke={colors.primary}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            filter={`url(#hud-glow-${variant})`}
            className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
          />
        </g>
      </svg>

      {/* Center Readout Slot */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
        {children}
      </div>

      {telemetryBottom && (
        <span
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 font-timer text-[10px] tracking-[0.18em] uppercase opacity-65 whitespace-nowrap"
          style={{ color: colors.primary }}
        >
          {telemetryBottom}
        </span>
      )}
    </div>
  );
}
