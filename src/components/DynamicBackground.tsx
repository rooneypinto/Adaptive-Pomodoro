import type { LayoutMode } from '../domain/types';

interface DynamicBackgroundProps {
  layoutMode: LayoutMode;
  isPaused: boolean;
}

/**
 * Relaxed, uplifting Living Ambient Mist background.
 * Uses GPU-accelerated slow-drifting low-saturation light clouds and subtle horizon waves
 * that adapt smoothly to Idle, Focus, Flow Overtime, and Break states.
 */
export function DynamicBackground({
  layoutMode,
  isPaused,
}: DynamicBackgroundProps) {
  const pauseClass = isPaused ? 'hud-paused' : '';

  return (
    <div
      aria-hidden="true"
      data-testid="dynamic-background"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Drifting Mist Cloud 1 (top-left) */}
      <div
        className={`absolute -top-32 -left-24 w-[44rem] h-[44rem] rounded-full blur-[110px] transition-colors duration-1000 animate-mist-a ${pauseClass}`}
        style={{ background: 'radial-gradient(circle, var(--orb-1), transparent 68%)' }}
      />

      {/* Drifting Mist Cloud 2 (bottom-right) */}
      <div
        className={`absolute -bottom-36 -right-24 w-[46rem] h-[46rem] rounded-full blur-[120px] transition-colors duration-1000 animate-mist-b ${pauseClass}`}
        style={{ background: 'radial-gradient(circle, var(--orb-2), transparent 68%)' }}
      />

      {/* Drifting Warm Horizon Cloud 3 (center-top uplift so it never feels dark/sad) */}
      <div
        className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full blur-[115px] transition-colors duration-1000 animate-mist-c ${pauseClass}`}
        style={{ background: 'radial-gradient(circle, var(--orb-3), transparent 70%)' }}
      />

      {/* Soft SVG Ambient Horizon Waves */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-44 sm:h-56 opacity-25"
      >
        <path
          d="M0,256 C240,180 480,310 720,240 C960,170 1200,280 1440,210 L1440,420 L0,420 Z"
          fill="var(--orb-1)"
        />
        <path
          d="M0,310 C320,240 600,350 920,275 C1180,220 1320,300 1440,265 L1440,420 L0,420 Z"
          fill="var(--orb-2)"
        />
      </svg>

      {/* Subtle Orbital HUD fine coordinate rings in Jarvis mode */}
      {layoutMode === 'jarvis' && (
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(186,230,253,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(186,230,253,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      )}
    </div>
  );
}
