import type { ContextOption, EnergyLevel, EnergyPreset } from './types';

export const ENERGY_PRESETS: Record<EnergyLevel, EnergyPreset> = {
  low: {
    level: 'low',
    label: 'Baixa',
    percentageLabel: '~30%',
    badge: 'Micro-Pomodoro',
    focusMinutes: 10,
    breakMinutes: 3,
    description: 'Começo leve para vencer a inércia sem sobrecarregar.',
  },
  medium: {
    level: 'medium',
    label: 'Média',
    percentageLabel: '~70%',
    badge: 'Ciclo Padrão',
    focusMinutes: 25,
    breakMinutes: 5,
    description: 'Ritmo equilibrado para trabalho consistente.',
  },
  high: {
    level: 'high',
    label: 'Alta',
    percentageLabel: '100%',
    badge: 'Foco Profundo',
    focusMinutes: 25,
    breakMinutes: 5,
    description: 'Pronto para mergulhar — a prorrogação silenciosa protege seu flow.',
  },
};

export const CONTEXT_OPTIONS: ContextOption[] = [
  { id: 'code', label: 'Código', shortHint: 'Programação & arquitetura' },
  { id: 'study', label: 'Estudo', shortHint: 'Leitura & aprendizagem' },
  { id: 'writing', label: 'Escrita', shortHint: 'Documentos & criação' },
  { id: 'admin', label: 'Reunião/Admin', shortHint: 'Gestão & comunicação' },
];

export const CUSTOM_DURATION_CHOICES = [20, 25, 35, 45] as const;

export const PROPORTIONAL_BREAK_RATIO = 5; // 5:1 focus-to-break ratio
export const MIN_BREAK_SECONDS = 120;      // 2 min minimum restorative break
export const MAX_BREAK_SECONDS = 1200;     // 20 min sensible ceiling

/**
 * Resolves the planned focus and default break duration (in seconds)
 * based on the user's pre-session energy check-in.
 */
export function resolveCycleDurations(
  energy: EnergyLevel,
  customFocusMinutes?: number,
): { focusSeconds: number; defaultBreakSeconds: number } {
  const preset = ENERGY_PRESETS[energy];

  // Low energy always suggests the Micro-Pomodoro (10 min / 3 min)
  if (energy === 'low') {
    return {
      focusSeconds: preset.focusMinutes * 60,
      defaultBreakSeconds: preset.breakMinutes * 60,
    };
  }

  const focusMin =
    customFocusMinutes && customFocusMinutes >= 10 && customFocusMinutes <= 90
      ? customFocusMinutes
      : preset.focusMinutes;

  return {
    focusSeconds: focusMin * 60,
    defaultBreakSeconds: calculateProportionalBreakSeconds(focusMin * 60, energy),
  };
}

/**
 * Computes proportional break duration (5:1 ratio) based on total focused seconds,
 * clamped between MIN_BREAK_SECONDS (2 min) and MAX_BREAK_SECONDS (20 min).
 * For a completed 10-min low-energy Micro-Pomodoro without overtime, preserves the 3-min break rule.
 */
export function calculateProportionalBreakSeconds(
  totalFocusSeconds: number,
  energy: EnergyLevel = 'medium',
): number {
  if (energy === 'low' && totalFocusSeconds <= 10 * 60) {
    return totalFocusSeconds < 5 * 60 ? MIN_BREAK_SECONDS : 3 * 60;
  }

  const rawBreak = Math.round(totalFocusSeconds / PROPORTIONAL_BREAK_RATIO);
  // Round to nearest 30 seconds for clean calm display
  const rounded = Math.round(rawBreak / 30) * 30;
  return Math.max(MIN_BREAK_SECONDS, Math.min(MAX_BREAK_SECONDS, rounded));
}
