export type EnergyLevel = 'low' | 'medium' | 'high';

export type PostSessionFeeling = 'drained' | 'steady' | 'energized';

export type ContextTag = 'code' | 'study' | 'writing' | 'admin';

export type TimerPhase =
  | 'IDLE'
  | 'CHECK_IN'
  | 'FOCUSING'
  | 'FLOW_OVERTIME'
  | 'BREAK';

export type LayoutMode = 'calm' | 'jarvis' | 'zen';

export type SoundscapeMode =
  | 'off'
  | 'birds'
  | 'forest'
  | 'rain_light'
  | 'rain_heavy'
  | 'rain_storm'
  | 'brown'
  | 'pink'
  | 'drone';

export type RadioStationId =
  | 'off'
  | 'fluxfm_chillhop'
  | 'france_classique'
  | 'somafm_groovesalad'
  | 'somafm_dronezone'
  | 'radioparadise_mellow';

export interface ParkedThought {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

export interface Session {
  id: string;
  categoria: ContextTag;
  energia_inicial: EnergyLevel;
  energia_final?: PostSessionFeeling;
  intencao?: string;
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

export type BreakMissionType =
  | 'breathing'
  | 'eye_rest'
  | 'hydration'
  | 'hands'
  | 'arms'
  | 'stand'
  | 'relax';

export type BreakMissionCategory = 'all' | 'hands' | 'arms' | 'stand' | 'mind';

export interface BreakMission {
  id: string;
  type: BreakMissionType;
  category: Exclude<BreakMissionCategory, 'all'>;
  title: string;
  description: string;
  durationSeconds: number;
  recommendedFor: ContextTag[];
}

export interface UserPreferences {
  lastContext: ContextTag;
  layoutMode: LayoutMode;
  soundEnabled: boolean;
  soundscape: SoundscapeMode;
  soundscapeVolume: number; // 0..1
  radioStation: RadioStationId;
  radioVolume: number; // 0..1
  customFocusMinutes: number; // used when user customizes Medium/High duration
  useCustomForStandard: boolean;
}
