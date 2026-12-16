export type EnergyLevel = 'low' | 'medium' | 'high';

export type PostSessionFeeling = 'drained' | 'steady' | 'energized';

export type ContextTag = 'code' | 'study' | 'writing' | 'admin';

export type TimerPhase =
  | 'IDLE'
  | 'CHECK_IN'
  | 'FOCUSING'
  | 'FLOW_OVERTIME'
  | 'BREAK';

export interface Session {
  id: string;
  categoria: ContextTag;
  energia_inicial: EnergyLevel;
  energia_final?: PostSessionFeeling;
  duracao_planejada: number; // seconds
  duracao_real: number;      // seconds (total focused time)
  tempo_flow_extra: number;  // seconds spent in FLOW_OVERTIME
  duracao_pausa: number;     // seconds (computed proportionally, e.g., 5:1)
  timestamp: string;         // ISO 8601
}

export interface EnergyPreset {
  level: EnergyLevel;
  label: string;
  percentageLabel: string;
  badge: string;
  focusMinutes: number;
  breakMinutes: number;
  description: string;
}

export interface ContextOption {
  id: ContextTag;
  label: string;
  shortHint: string;
}

export type BreakMissionType = 'breathing' | 'eye_rest' | 'hydration' | 'stretch' | 'posture';

export interface BreakMission {
  id: string;
  type: BreakMissionType;
  title: string;
  description: string;
  durationSeconds: number;
  recommendedFor: ContextTag[];
}

export interface UserPreferences {
  lastContext: ContextTag;
  soundEnabled: boolean;
  customFocusMinutes: number; // used when user customizes Medium/High duration
  useCustomForStandard: boolean;
}
