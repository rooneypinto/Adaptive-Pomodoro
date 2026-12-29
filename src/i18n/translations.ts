export type Locale = 'pt' | 'en' | 'fr' | 'es' | 'de' | 'lb' | 'zh';

export const LOCALE_OPTIONS: { code: Locale; short: string; name: string }[] = [
  { code: 'pt', short: 'PT', name: 'Português' },
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'fr', short: 'FR', name: 'Français' },
  { code: 'es', short: 'ES', name: 'Español' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
  { code: 'lb', short: 'LB', name: 'Lëtzebuergesch' },
  { code: 'zh', short: '中文', name: '简体中文' },
];

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  footerLeft: string;
  footerRight: string;
  installApp: string;
  insightsBtn: string;
  layoutLabel: string;
  settingsLabel: string;
  soundCuesLabel: string;
  notifyLabel: string;
  keepAwakeLabel: string;
  notifyBlocked: string;
  notifyFocusTitle: string;
  notifyFocusBody: string;
  notifyBreakTitle: string;
  notifyBreakBody: string;
  focusDurationLabel: string;
  layoutHints: {
    calm: string;
    jarvis: string;
    zen: string;
  };
  layouts: {
    calm: string;
    jarvis: string;
    zen: string;
  };

  // Check-in
  checkInEyebrow: string;
  checkInTitle: string;
  checkInSubtitle: string;
  sessionContextLabel: string;
  energyLevelLabel: string;
  audioTabLabel: string;
  autoEnergyBadge: string;
  autoEnergyToggleLabel: string;
  autoEnergyToggleDesc: string;
  autoEnergyOverrideBtn: string;
  autoEnergyReasons: Record<
    'recent_fatigue' | 'chained_recovery' | 'recent_flow' | 'time_slot_peak' | 'baseline',
    string
  >;
  moodThemeLabel: string;
  moodThemes: Record<'daylight' | 'dawn' | 'forest' | 'sunset' | 'ocean', string>;
  languageLabel: string;
  customizeBtn: string;
  cycleShort: string;
  intentionPlaceholder: string;
  customDurationHint: string;
  reactiveAudioLabel: string;
  freeRadioLabel: string;
  offlineBadge: string;
  onlineBadge: string;
  applySuggestion: string;
  startCta: string;
  focusAbbr: string;
  breakAbbr: string;

  // Contexts
  contexts: {
    code: string;
    study: string;
    writing: string;
    other: string;
  };

  // Energy
  energy: {
    low: { label: string; badge: string; desc: string };
    medium: { label: string; badge: string; desc: string };
    high: { label: string; badge: string; desc: string };
  };

  // Timer
  energyPrefix: string;
  flowBadge: string;
  pausedLabel: string;
  flowExtraLabel: string;
  focusingLabel: string;
  totalFocused: string;
  goalLabel: string;
  flowBannerTitle: string;
  flowBannerBreakPrefix: string;
  flowSoftCeiling: string;
  focusBannerPrefix: string;
  focusBannerSuffix: string;
  pauseBtn: string;
  resumeBtn: string;
  finishFlowBtn: string;
  finishFocusBtn: string;
  cancelSessionAria: string;
  parkThoughtBtn: string;
  miniPlayerOpen: string;
  miniPlayerClose: string;

  // Soundscapes & Radio
  soundscapeStatusFlow: string;
  soundscapeStatusClosing: string;
  soundscapeStatusActive: string;
  soundscapes: {
    off: string;
    forest: string;
    rain_light: string;
    rain_heavy: string;
    brown: string;
    ocean: string;
  };
  musicTitle: string;
  musicHint: string;
  musicImport: string;
  musicRemove: string;
  musicError: string;
  volumeLabel: string;
  reloadBtn: string;
  externalSitesLabel: string;
  radioAttribution: string;

  // Parking Lot
  parkingTitle: string;
  parkingPlaceholder: string;
  parkingHint: string;
  parkingSave: string;
  parkingCapturedHint: string;

  // Break View
  breakBadge: string;
  breakSummaryFocused: string;
  breakSummaryFlow: string;
  breakSummaryRatio: string;
  microMissionEyebrow: string;
  swapMissionBtn: string;
  eyeCountdownPrefix: string;
  eyeRestDone: string;
  eyeRestStartBtn: string;
  missionDoneLabel: string;
  missionMarkDoneBtn: string;
  feelingPrompt: string;
  feelings: {
    drained: string;
    steady: string;
    energized: string;
  };
  resumeBreakBtn: string;
  newCycleBtn: string;

  // Breathing Guide
  breathDone: string;
  breathDoneMsg: string;
  breathIdleMsg: string;
  breathInspire: string;
  breathHold: string;
  breathExpire: string;
  breathPause: string;
  breathContinue: string;
  breathStart: string;
  breathReset: string;

  // Break Missions
  missions: {
    'eye-20-20-20': { title: string; desc: string };
    'breathing-60s': { title: string; desc: string };
    'neck-stretch': { title: string; desc: string };
    hydrate: { title: string; desc: string };
    'posture-reset': { title: string; desc: string };
  };

  // Insights & History Drawer
  drawerTitle: string;
  drawerSubtitleSingle: string;
  drawerSubtitlePlural: string;
  batteryTitle: string;
  batteryFresh: string;
  batteryBalanced: string;
  batteryRecharge: string;
  batterySummary: (focusedMin: number, budgetMin: number) => string;
  tabHistory: string;
  tabHeatmap: string;
  emptyHistoryTitle: string;
  emptyHistoryDesc: string;
  heatmapIntro: string;
  clearHistoryBtn: string;
  timeSlots: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
  };

  // Copilot Suggestions
  copilotBurnoutTitle: string;
  copilotBurnoutMsg: string;
  copilotPeakTitle: string;
  copilotPeakMsg: (avgFlowMin: number, ctxLabel: string, slotLabel: string, rangeLabel: string) => string;

  // Desktop App, Global Shortcut & Updater
  desktopSectionTitle: string;
  globalShortcutLabel: string;
  globalShortcutDesc: string;
  globalShortcutActive: string;
  globalShortcutDisabled: string;
  globalShortcutConflict: string;
  appUpdatesLabel: string;
  currentVersionLabel: string;
  checkUpdatesBtn: string;
  checkingUpdates: string;
  upToDateLabel: string;
  updateAvailableLabel: string;
  downloadRestartBtn: string;
  downloadingUpdate: string;
  restartingApp: string;
  updaterUnconfigured: string;
  updaterCheckError: string;
  openReleasesLink: string;
  compactModeLabel: string;
  expandModeLabel: string;
  pinOnTopLabel: string;
  pinnedOnTopLabel: string;
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  pt: {
    appName: 'Pomodoro Adaptativo',
    tagline: 'Companheiro de Foco',
    footerLeft: 'Companheiro de Energia & Flow • 100% Local-First',
    footerRight: 'Sem vigilância • Sem alarmes intrusivos',
    installApp: 'Instalar app',
    insightsBtn: 'Insights',
    layoutLabel: 'Layout',
    settingsLabel: 'Definições',
    soundCuesLabel: 'Avisos sonoros',
    notifyLabel: 'Notificações',
    keepAwakeLabel: 'Manter o ecrã ligado no foco',
    notifyBlocked: 'As notificações estão bloqueadas. Permita-as nas definições do navegador ou do sistema.',
    notifyFocusTitle: 'Foco concluído',
    notifyFocusBody: 'O tempo de flow começou. Faça a pausa quando quiser.',
    notifyBreakTitle: 'Pausa concluída',
    notifyBreakBody: 'Pronto para o próximo ciclo.',
    focusDurationLabel: 'Duração do foco',
    layoutHints: {
      calm: 'Ecrã simples, com tudo à vista.',
      jarvis: 'O temporizador dentro de anéis orbitais animados.',
      zen: 'Só o essencial: o resto esbate-se durante o foco.',
    },
    layouts: {
      calm: 'Sereno',
      jarvis: 'Orbital HUD',
      zen: 'Zen',
    },

    checkInEyebrow: 'Check-in de Energia & Contexto',
    checkInTitle: 'Como está sua energia agora?',
    checkInSubtitle: 'Escolha o contexto e toque no seu nível de energia para iniciar em 1 clique.',
    sessionContextLabel: 'Atividade de foco',
    energyLevelLabel: 'Nível de energia atual',
    audioTabLabel: 'Áudio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Energia automática',
    autoEnergyToggleDesc:
      'Infere o ritmo pelo uso do timer (flow, pausas e sequência) e oculta os cartões manuais.',
    autoEnergyOverrideBtn: 'Ajustar',
    autoEnergyReasons: {
      recent_fatigue: 'Ritmo suave após desgaste',
      chained_recovery: 'Retomando o ritmo',
      recent_flow: 'Mantendo o embalo de flow',
      time_slot_peak: 'Janela de pico neste horário',
      baseline: 'Ritmo equilibrado',
    },
    moodThemeLabel: 'Clima & Cores',
    languageLabel: 'Idioma',
    moodThemes: {
      daylight: 'Luz do Dia',
      dawn: 'Céu Suave',
      forest: 'Floresta',
      sunset: 'Entardecer',
      ocean: 'Noite',
    },
    customizeBtn: 'Personalizar',
    cycleShort: 'Ciclo',
    intentionPlaceholder: 'Intenção opcional para este bloco (ex: refatorar hook de autenticação)...',
    customDurationHint: 'Duração Média / Alta (Baixa mantém Micro-Pomodoro 10m):',
    reactiveAudioLabel: 'Áudio generativo reativo',
    freeRadioLabel: 'Rádio foco gratuita',
    offlineBadge: 'Offline',
    onlineBadge: 'Requer internet',
    applySuggestion: 'Aplicar sugestão →',
    startCta: 'Iniciar →',
    focusAbbr: 'foco',
    breakAbbr: 'pausa',

    contexts: {
      code: 'Código',
      study: 'Estudo',
      writing: 'Escrita',
      other: 'Outro',
    },

    energy: {
      low: {
        label: 'Baixa',
        badge: 'Micro-Pomodoro',
        desc: 'Começo leve para vencer a inércia sem sobrecarregar.',
      },
      medium: {
        label: 'Média',
        badge: 'Ciclo Padrão',
        desc: 'Ritmo equilibrado para trabalho consistente.',
      },
      high: {
        label: 'Alta',
        badge: 'Foco Profundo',
        desc: 'Pronto para mergulhar — a prorrogação silenciosa protege seu flow.',
      },
    },

    energyPrefix: 'Energia',
    flowBadge: 'Prorrogação Silenciosa (Flow)',
    pausedLabel: 'Em pausa',
    flowExtraLabel: 'Tempo extra em flow',
    focusingLabel: 'Em foco',
    totalFocused: 'Total focado',
    goalLabel: 'Meta',
    flowBannerTitle: 'Seu ciclo terminou sem alarmes bruscos para proteger seu estado de flow.',
    flowBannerBreakPrefix: 'Ao encerrar agora, sua pausa proporcional (5:1) será de',
    flowSoftCeiling: 'Lembrete gentil: você já está há mais de 30 min em prorrogação — considere uma pausa restauradora em breve.',
    focusBannerPrefix: 'Ao chegar em 00:00, o modo flow entra silenciosamente. Pausa estimada:',
    focusBannerSuffix: '',
    pauseBtn: 'Pausar',
    resumeBtn: 'Retomar',
    finishFlowBtn: 'Encerrar Flow e Descansar',
    finishFocusBtn: 'Concluir e Descansar',
    cancelSessionAria: 'Cancelar sessão',
    parkThoughtBtn: 'Estacionar pensamento',
    miniPlayerOpen: 'Mini-player',
    miniPlayerClose: 'Fechar mini-player',

    soundscapeStatusFlow: 'Textura profunda (Flow)',
    soundscapeStatusClosing: 'Sinal suave de encerramento',
    soundscapeStatusActive: 'Ativo',
    soundscapes: {
      off: 'Silêncio',
      forest: 'Floresta (gravada)',
      rain_light: 'Chuva Leve',
      rain_heavy: 'Chuva Forte',
      brown: 'Vento Suave',
      ocean: 'Ondas do Mar',
    },
    musicTitle: 'A minha playlist',
    musicHint: 'Importe ficheiros de áudio seus. Ficam só neste dispositivo, tocam no foco e param nas pausas. Use apenas música que tenha direito de ouvir.',
    musicImport: 'Importar música',
    musicRemove: 'Remover',
    musicError: 'Não foi possível guardar ou tocar esse ficheiro.',
    volumeLabel: 'Volume',
    reloadBtn: 'Atualizar agora',
    externalSitesLabel: 'Abrir no site oficial (grátis):',
    radioAttribution: 'Os streams e as músicas pertencem às respectivas emissoras. Este app não os hospeda nem é afiliado a elas.',

    parkingTitle: 'Estacionamento Mental',
    parkingPlaceholder: 'Despeje o pensamento aqui e volte ao flow...',
    parkingHint: 'Ele reaparecerá somente na sua próxima pausa.',
    parkingSave: 'Salvar',
    parkingCapturedHint: 'Capturados durante o foco',

    breakBadge: 'Pausa Ativa & Restauradora',
    breakSummaryFocused: 'Você focou por',
    breakSummaryFlow: 'de flow',
    breakSummaryRatio: 'Pausa calculada na proporção 5:1.',
    microMissionEyebrow: 'Micro-missão anti-rolagem',
    swapMissionBtn: 'Trocar',
    eyeCountdownPrefix: 'Olhe para longe:',
    eyeRestDone: 'Visão descansada!',
    eyeRestStartBtn: 'Contar 20 segundos',
    missionDoneLabel: 'Missão concluída',
    missionMarkDoneBtn: 'Marcar como feita',
    feelingPrompt: 'Como terminou o bloco?',
    feelings: {
      drained: 'Esgotado',
      steady: 'Estável',
      energized: 'Energizado',
    },
    resumeBreakBtn: 'Retomar pausa',
    newCycleBtn: 'Novo ciclo',

    breathDone: 'Concluído',
    breathDoneMsg: 'Respiração concluída. Sinta a calma.',
    breathIdleMsg: 'Ritmo 4-4-6 para desacelerar em 60 segundos',
    breathInspire: 'Inspire lentamente',
    breathHold: 'Segure suavemente',
    breathExpire: 'Expire soltando os ombros',
    breathPause: 'Pausar guia',
    breathContinue: 'Continuar',
    breathStart: 'Iniciar respiração',
    breathReset: 'Reiniciar',

    missions: {
      'eye-20-20-20': {
        title: 'Regra 20-20-20 para a visão',
        desc: 'Tire os olhos da tela e fixe o olhar em um ponto a pelo menos 6 metros de distância por 20 segundos.',
      },
      'breathing-60s': {
        title: 'Respiração guiada (60s)',
        desc: 'Inspire por 4s, segure por 4s e expire suavemente por 6s para desacelerar o sistema nervoso.',
      },
      'neck-stretch': {
        title: 'Alongamento cervical e ombros',
        desc: 'Solte os ombros longe das orelhas, incline a cabeça suavemente para cada lado por 15 segundos e gire os punhos.',
      },
      hydrate: {
        title: 'Levante-se e beba água',
        desc: 'Afaste-se da mesa, dê alguns passos e tome um copo cheio de água longe do celular.',
      },
      'posture-reset': {
        title: 'Descompressão de coluna',
        desc: 'Fique em pé, entrelace os dedos acima da cabeça e espreguice-se profundamente por 30 segundos.',
      },
    },

    drawerTitle: 'Autoconhecimento & Histórico',
    drawerSubtitleSingle: '100% local no navegador (1 sessão)',
    drawerSubtitlePlural: '100% local no navegador ({n} sessões)',
    batteryTitle: 'Bateria Cognitiva de Hoje',
    batteryFresh: 'Bateria plena',
    batteryBalanced: 'Ritmo sustentável',
    batteryRecharge: 'Hora de desacelerar',
    batterySummary: (f, b) => `${f} min focados hoje de uma meta sustentável de ${b} min.`,
    tabHistory: 'Histórico',
    tabHeatmap: 'Mapa Cognitivo',
    emptyHistoryTitle: 'Nenhuma sessão concluída ainda.',
    emptyHistoryDesc: 'Complete um ciclo de foco para registrar energia, contexto e tempo extra em flow.',
    heatmapIntro: 'Cruza seus horários do dia com cada categoria de tarefa, destacando onde você acumula mais foco e prorrogação em flow.',
    clearHistoryBtn: 'Limpar histórico local',
    timeSlots: {
      morning: 'Manhã',
      afternoon: 'Tarde',
      evening: 'Noite',
      night: 'Madrugada',
    },

    copilotBurnoutTitle: 'Proteção contra desgaste',
    copilotBurnoutMsg: 'Seus últimos 2 blocos terminaram com sensação de desgaste. Que tal um Micro-Pomodoro (10m) leve para manter o ritmo sem forçar?',
    copilotPeakTitle: 'Janela de pico de flow detectada',
    copilotPeakMsg: (m, c, s, r) =>
      `Você costuma estender +${m} min de flow em ${c} no período da ${s.toLowerCase()} (${r}). Um bloco de 35 min combina com seu ritmo agora.`,

    desktopSectionTitle: 'App Desktop & Atualizações',
    globalShortcutLabel: 'Atalho global (Estacionamento)',
    globalShortcutDesc: 'Traz o app para frente e abre o Estacionamento Mental de qualquer lugar.',
    globalShortcutActive: 'Ativo',
    globalShortcutDisabled: 'Desativado',
    globalShortcutConflict: 'Atalho indisponível — outro app já usa esta combinação. Escolha outro atalho.',
    appUpdatesLabel: 'Atualizações do app',
    currentVersionLabel: 'Versão atual',
    checkUpdatesBtn: 'Buscar atualizações',
    checkingUpdates: 'Verificando...',
    upToDateLabel: 'Você está na versão mais recente.',
    updateAvailableLabel: 'Nova versão disponível',
    downloadRestartBtn: 'Baixar e reiniciar',
    downloadingUpdate: 'Baixando atualização...',
    restartingApp: 'Reiniciando...',
    updaterUnconfigured: 'Atualizações automáticas inativas nesta compilação local.',
    updaterCheckError: 'Não foi possível verificar atualizações agora.',
    openReleasesLink: 'Ver lançamentos no GitHub',
    compactModeLabel: 'Modo compacto',
    expandModeLabel: 'Expandir janela',
    pinOnTopLabel: 'Fixar no topo',
    pinnedOnTopLabel: 'Fixado',
  },

  en: {
    appName: 'Adaptive Pomodoro',
    tagline: 'Calm Focus Companion',
    footerLeft: 'Energy & Flow Companion • 100% Local-First',
    footerRight: 'Zero surveillance • No jarring alarms',
    installApp: 'Install app',
    insightsBtn: 'Insights',
    layoutLabel: 'Layout',
    settingsLabel: 'Settings',
    soundCuesLabel: 'Sound cues',
    notifyLabel: 'Notifications',
    keepAwakeLabel: 'Keep screen on during focus',
    notifyBlocked: 'Notifications are blocked. Allow them in your browser or system settings.',
    notifyFocusTitle: 'Focus complete',
    notifyFocusBody: 'Flow time has started. Take your break when ready.',
    notifyBreakTitle: 'Break over',
    notifyBreakBody: 'Ready for the next cycle.',
    focusDurationLabel: 'Focus duration',
    layoutHints: {
      calm: 'Simple screen with everything in view.',
      jarvis: 'The timer inside animated orbital rings.',
      zen: 'Only the essentials: the rest fades during focus.',
    },
    layouts: {
      calm: 'Calm',
      jarvis: 'Orbital HUD',
      zen: 'Zen',
    },

    checkInEyebrow: 'Energy & Context Check-in',
    checkInTitle: 'How is your energy right now?',
    checkInSubtitle: 'Pick your context and tap an energy level to start in 1 click.',
    sessionContextLabel: 'Focus Activity',
    energyLevelLabel: 'Current Energy Level',
    audioTabLabel: 'Audio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Automatic energy',
    autoEnergyToggleDesc:
      'Infers your pace from timer behavior (flow overtime, pauses, chaining) and hides manual cards.',
    autoEnergyOverrideBtn: 'Adjust',
    autoEnergyReasons: {
      recent_fatigue: 'Gentle pace after fatigue',
      chained_recovery: 'Building momentum',
      recent_flow: 'Riding flow momentum',
      time_slot_peak: 'Peak window for this hour',
      baseline: 'Steady rhythm',
    },
    moodThemeLabel: 'Mood & Colors',
    languageLabel: 'Language',
    moodThemes: {
      daylight: 'Daylight',
      dawn: 'Soft Sky',
      forest: 'Forest',
      sunset: 'Sunset',
      ocean: 'Midnight',
    },
    customizeBtn: 'Customize',
    cycleShort: 'Cycle',
    intentionPlaceholder: 'Optional 1-line intention (e.g. refactor auth hook)...',
    customDurationHint: 'Medium / High duration (Low keeps 10m Micro-Pomodoro):',
    reactiveAudioLabel: 'Reactive generative audio',
    freeRadioLabel: 'Free focus radio',
    offlineBadge: 'Offline',
    onlineBadge: 'Needs internet',
    applySuggestion: 'Apply suggestion →',
    startCta: 'Start →',
    focusAbbr: 'focus',
    breakAbbr: 'break',

    contexts: {
      code: 'Code',
      study: 'Study',
      writing: 'Writing',
      other: 'Other',
    },

    energy: {
      low: {
        label: 'Low',
        badge: 'Micro-Pomodoro',
        desc: 'Gentle start to overcome inertia without overwhelm.',
      },
      medium: {
        label: 'Medium',
        badge: 'Standard Cycle',
        desc: 'Balanced rhythm for steady, sustainable work.',
      },
      high: {
        label: 'High',
        badge: 'Deep Focus',
        desc: 'Ready to dive deep — silent overtime protects your flow.',
      },
    },

    energyPrefix: 'Energy',
    flowBadge: 'Silent Overtime (Flow)',
    pausedLabel: 'Paused',
    flowExtraLabel: 'Extra time in flow',
    focusingLabel: 'Focusing',
    totalFocused: 'Total focused',
    goalLabel: 'Goal',
    flowBannerTitle: 'Your cycle finished without jarring alarms to protect your flow state.',
    flowBannerBreakPrefix: 'Stopping now grants a proportional (5:1) break of',
    flowSoftCeiling: 'Gentle reminder: you have been in overtime for 30+ min — consider a restorative break soon.',
    focusBannerPrefix: 'At 00:00, silent flow overtime begins automatically. Estimated break:',
    focusBannerSuffix: '',
    pauseBtn: 'Pause',
    resumeBtn: 'Resume',
    finishFlowBtn: 'End Flow & Rest',
    finishFocusBtn: 'Finish & Rest',
    cancelSessionAria: 'Cancel session',
    parkThoughtBtn: 'Park a thought',
    miniPlayerOpen: 'Mini-player',
    miniPlayerClose: 'Close mini-player',

    soundscapeStatusFlow: 'Deep texture (Flow)',
    soundscapeStatusClosing: 'Gentle closing cue',
    soundscapeStatusActive: 'Active',
    soundscapes: {
      off: 'Silence',
      forest: 'Forest (recorded)',
      rain_light: 'Light Rain',
      rain_heavy: 'Heavy Rain',
      brown: 'Soft Wind',
      ocean: 'Ocean Waves',
    },
    musicTitle: 'My playlist',
    musicHint: 'Import your own audio files. They stay on this device, play during focus and pause on breaks. Only use music you have the right to listen to.',
    musicImport: 'Import music',
    musicRemove: 'Remove',
    musicError: 'Could not save or play that file.',
    volumeLabel: 'Volume',
    reloadBtn: 'Reload',
    externalSitesLabel: 'Open on the official site (free):',
    radioAttribution: 'Streams and music belong to their respective broadcasters. This app does not host them and is not affiliated with them.',

    parkingTitle: 'Thought Parking Lot',
    parkingPlaceholder: 'Dump the stray thought here and return to flow...',
    parkingHint: 'It will resurface only during your next break.',
    parkingSave: 'Save',
    parkingCapturedHint: 'Captured during focus',

    breakBadge: 'Active Restorative Break',
    breakSummaryFocused: 'You focused for',
    breakSummaryFlow: 'flow',
    breakSummaryRatio: 'Break scaled at a 5:1 ratio.',
    microMissionEyebrow: 'Anti-doomscroll micro-mission',
    swapMissionBtn: 'Swap',
    eyeCountdownPrefix: 'Look into the distance:',
    eyeRestDone: 'Eyes rested!',
    eyeRestStartBtn: 'Count 20 seconds',
    missionDoneLabel: 'Mission complete',
    missionMarkDoneBtn: 'Mark as done',
    feelingPrompt: 'How did this block leave you?',
    feelings: {
      drained: 'Drained',
      steady: 'Steady',
      energized: 'Energized',
    },
    resumeBreakBtn: 'Resume break',
    newCycleBtn: 'New cycle',

    breathDone: 'Done',
    breathDoneMsg: 'Breathing complete. Enjoy the calm.',
    breathIdleMsg: '4-4-6 rhythm to unwind in 60 seconds',
    breathInspire: 'Inhale slowly',
    breathHold: 'Hold gently',
    breathExpire: 'Exhale and drop your shoulders',
    breathPause: 'Pause guide',
    breathContinue: 'Continue',
    breathStart: 'Start breathing',
    breathReset: 'Reset',

    missions: {
      'eye-20-20-20': {
        title: '20-20-20 Eye Rule',
        desc: 'Look away from the screen at an object at least 20 feet (6m) away for 20 seconds.',
      },
      'breathing-60s': {
        title: 'Guided Breathing (60s)',
        desc: 'Inhale for 4s, hold for 4s, and exhale softly for 6s to calm your nervous system.',
      },
      'neck-stretch': {
        title: 'Neck & Shoulder Stretch',
        desc: 'Drop your shoulders away from your ears, tilt your head gently to each side for 15s, and roll your wrists.',
      },
      hydrate: {
        title: 'Stand Up & Hydrate',
        desc: 'Step away from your desk, take a few steps, and drink a full glass of water away from your phone.',
      },
      'posture-reset': {
        title: 'Spine Decompression',
        desc: 'Stand tall, interlace your fingers overhead, and stretch deeply for 30 seconds.',
      },
    },

    drawerTitle: 'Self-Knowledge & History',
    drawerSubtitleSingle: '100% local in your browser (1 session)',
    drawerSubtitlePlural: '100% local in your browser ({n} sessions)',
    batteryTitle: "Today's Cognitive Battery",
    batteryFresh: 'Full capacity',
    batteryBalanced: 'Sustainable pace',
    batteryRecharge: 'Time to recharge',
    batterySummary: (f, b) => `${f} min focused today out of a sustainable ${b} min daily budget.`,
    tabHistory: 'History',
    tabHeatmap: 'Cognitive Map',
    emptyHistoryTitle: 'No completed sessions yet.',
    emptyHistoryDesc: 'Complete a focus cycle to log energy, context, and extra flow time.',
    heatmapIntro: 'Crosses time of day with each task category to reveal where you achieve the deepest focus and flow.',
    clearHistoryBtn: 'Clear local history',
    timeSlots: {
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      night: 'Late Night',
    },

    copilotBurnoutTitle: 'Burnout protection',
    copilotBurnoutMsg: 'Your last 2 blocks ended feeling drained. Try a gentle 10m Micro-Pomodoro to keep momentum without pushing.',
    copilotPeakTitle: 'Peak flow window detected',
    copilotPeakMsg: (m, c, s, r) =>
      `You typically extend +${m} min of flow in ${c} during the ${s.toLowerCase()} (${r}). A 35m block fits your rhythm now.`,

    desktopSectionTitle: 'Desktop App & Updates',
    globalShortcutLabel: 'Global shortcut (Parking Lot)',
    globalShortcutDesc: 'Summons the window and focuses the Thought Parking Lot from anywhere.',
    globalShortcutActive: 'Active',
    globalShortcutDisabled: 'Paused',
    globalShortcutConflict: 'Shortcut conflict — another app claimed this combination. Try a preset below.',
    appUpdatesLabel: 'App updates',
    currentVersionLabel: 'Current version',
    checkUpdatesBtn: 'Check for updates',
    checkingUpdates: 'Checking...',
    upToDateLabel: 'You are on the latest version.',
    updateAvailableLabel: 'Update available',
    downloadRestartBtn: 'Download & Restart',
    downloadingUpdate: 'Downloading update...',
    restartingApp: 'Restarting...',
    updaterUnconfigured: 'In-app auto-updates are disabled in this local build.',
    updaterCheckError: 'Could not check for updates right now.',
    openReleasesLink: 'View GitHub Releases',
    compactModeLabel: 'Compact mode',
    expandModeLabel: 'Expand window',
    pinOnTopLabel: 'Pin on top',
    pinnedOnTopLabel: 'Pinned',
  },

  fr: {
    appName: 'Pomodoro Adaptatif',
    tagline: 'Compagnon de Flow',
    footerLeft: 'Compagnon Énergie & Flow • 100% Local-First',
    footerRight: 'Zéro surveillance • Sans alarmes brusques',
    installApp: "Installer l'app",
    insightsBtn: 'Aperçus',
    layoutLabel: 'Interface',
    settingsLabel: 'Réglages',
    soundCuesLabel: 'Signaux sonores',
    notifyLabel: 'Notifications',
    keepAwakeLabel: 'Garder l’écran allumé pendant le focus',
    notifyBlocked: 'Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur ou du système.',
    notifyFocusTitle: 'Focus terminé',
    notifyFocusBody: 'Le temps de flow a commencé. Faites une pause quand vous voulez.',
    notifyBreakTitle: 'Pause terminée',
    notifyBreakBody: 'Prêt pour le prochain cycle.',
    focusDurationLabel: 'Durée du focus',
    layoutHints: {
      calm: 'Écran simple, tout est visible.',
      jarvis: 'Le minuteur au centre d’anneaux orbitaux animés.',
      zen: 'L’essentiel : le reste s’estompe pendant le focus.',
    },
    layouts: {
      calm: 'Serein',
      jarvis: 'HUD Orbital',
      zen: 'Zen',
    },

    checkInEyebrow: "Check-in d'Énergie & Contexte",
    checkInTitle: 'Quel est votre niveau d’énergie ?',
    checkInSubtitle: 'Choisissez le contexte et touchez votre énergie pour démarrer en 1 clic.',
    sessionContextLabel: 'Activité de focus',
    energyLevelLabel: 'Niveau d’énergie actuel',
    audioTabLabel: 'Audio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Énergie automatique',
    autoEnergyToggleDesc:
      'Déduit votre rythme depuis le minuteur (prolongation, pauses, enchaînement) et masque les cartes manuelles.',
    autoEnergyOverrideBtn: 'Ajuster',
    autoEnergyReasons: {
      recent_fatigue: 'Rythme doux après fatigue',
      chained_recovery: 'Reprise d’élan',
      recent_flow: 'Sur la lancée du flow',
      time_slot_peak: 'Créneau de pic à cette heure',
      baseline: 'Rythme équilibré',
    },
    moodThemeLabel: 'Ambiance & Couleurs',
    languageLabel: 'Langue',
    moodThemes: {
      daylight: 'Lumière',
      dawn: 'Ciel Doux',
      forest: 'Forêt',
      sunset: 'Crépuscule',
      ocean: 'Minuit',
    },
    customizeBtn: 'Personnaliser',
    cycleShort: 'Cycle',
    intentionPlaceholder: 'Intention facultative (ex : refactoriser l’authentification)...',
    customDurationHint: 'Durée Moyenne / Haute (Basse garde le Micro-Pomodoro 10m) :',
    reactiveAudioLabel: 'Audio génératif réactif',
    freeRadioLabel: 'Radio focus gratuite',
    offlineBadge: 'Hors ligne',
    onlineBadge: 'Internet requis',
    applySuggestion: 'Appliquer →',
    startCta: 'Démarrer →',
    focusAbbr: 'focus',
    breakAbbr: 'pause',

    contexts: {
      code: 'Code',
      study: 'Étude',
      writing: 'Écriture',
      other: 'Autre',
    },

    energy: {
      low: {
        label: 'Basse',
        badge: 'Micro-Pomodoro',
        desc: 'Démarrage doux pour vaincre l’inertie sans surcharge.',
      },
      medium: {
        label: 'Moyenne',
        badge: 'Cycle Standard',
        desc: 'Rythme équilibré pour un travail régulier.',
      },
      high: {
        label: 'Haute',
        badge: 'Focus Profond',
        desc: 'Prêt à plonger — la prolongation silencieuse protège votre flow.',
      },
    },

    energyPrefix: 'Énergie',
    flowBadge: 'Prolongation Silencieuse (Flow)',
    pausedLabel: 'En pause',
    flowExtraLabel: 'Temps bonus en flow',
    focusingLabel: 'En concentration',
    totalFocused: 'Total concentré',
    goalLabel: 'Objectif',
    flowBannerTitle: 'Votre cycle s’est terminé sans alarme brusque pour préserver votre flow.',
    flowBannerBreakPrefix: 'En terminant maintenant, votre pause proportionnelle (5:1) sera de',
    flowSoftCeiling: 'Rappel doux : plus de 30 min de prolongation — pensez à prendre une pause réparatrice.',
    focusBannerPrefix: 'À 00:00, le mode flow démarre en silence. Pause estimée :',
    focusBannerSuffix: '',
    pauseBtn: 'Pause',
    resumeBtn: 'Reprendre',
    finishFlowBtn: 'Terminer le Flow',
    finishFocusBtn: 'Terminer & Pause',
    cancelSessionAria: 'Annuler la session',
    parkThoughtBtn: 'Garer une pensée',
    miniPlayerOpen: 'Mini-lecteur',
    miniPlayerClose: 'Fermer mini-lecteur',

    soundscapeStatusFlow: 'Texture profonde (Flow)',
    soundscapeStatusClosing: 'Signal doux de fin',
    soundscapeStatusActive: 'Actif',
    soundscapes: {
      off: 'Silence',
      forest: 'Forêt (enregistrée)',
      rain_light: 'Pluie Fine',
      rain_heavy: 'Pluie Forte',
      brown: 'Vent Doux',
      ocean: 'Vagues',
    },
    musicTitle: 'Ma playlist',
    musicHint: 'Importez vos propres fichiers audio. Ils restent sur cet appareil, jouent pendant le focus et s’arrêtent aux pauses. N’utilisez que de la musique que vous avez le droit d’écouter.',
    musicImport: 'Importer de la musique',
    musicRemove: 'Supprimer',
    musicError: 'Impossible d’enregistrer ou de lire ce fichier.',
    volumeLabel: 'Volume',
    reloadBtn: 'Actualiser',
    externalSitesLabel: 'Ouvrir sur le site officiel (gratuit) :',
    radioAttribution: 'Les flux et la musique appartiennent à leurs diffuseurs respectifs. Cette application ne les héberge pas et n\'y est pas affiliée.',

    parkingTitle: 'Parking Mental',
    parkingPlaceholder: 'Déposez votre pensée ici et revenez au flow...',
    parkingHint: 'Elle réapparaîtra uniquement lors de votre prochaine pause.',
    parkingSave: 'Enregistrer',
    parkingCapturedHint: 'Capturées pendant le focus',

    breakBadge: 'Pause Active & Réparatrice',
    breakSummaryFocused: 'Concentration de',
    breakSummaryFlow: 'de flow',
    breakSummaryRatio: 'Pause calculée au ratio 5:1.',
    microMissionEyebrow: 'Micro-mission anti-scrolling',
    swapMissionBtn: 'Changer',
    eyeCountdownPrefix: 'Regardez au loin :',
    eyeRestDone: 'Yeux reposés !',
    eyeRestStartBtn: 'Compter 20 secondes',
    missionDoneLabel: 'Mission terminée',
    missionMarkDoneBtn: 'Marquer comme fait',
    feelingPrompt: 'Comment vous sentez-vous après ce bloc ?',
    feelings: {
      drained: 'Épuisé',
      steady: 'Stable',
      energized: 'Énergisé',
    },
    resumeBreakBtn: 'Reprendre la pause',
    newCycleBtn: 'Nouveau cycle',

    breathDone: 'Terminé',
    breathDoneMsg: 'Respiration terminée. Savourez le calme.',
    breathIdleMsg: 'Rythme 4-4-6 pour relâcher la pression en 60s',
    breathInspire: 'Inspirez lentement',
    breathHold: 'Retenez doucement',
    breathExpire: 'Expirez en relâchant les épaules',
    breathPause: 'Mettre en pause',
    breathContinue: 'Continuer',
    breathStart: 'Démarrer la respiration',
    breathReset: 'Réinitialiser',

    missions: {
      'eye-20-20-20': {
        title: 'Règle 20-20-20 pour les yeux',
        desc: 'Quittez l’écran des yeux et fixez un point à au moins 6 mètres pendant 20 secondes.',
      },
      'breathing-60s': {
        title: 'Respiration guidée (60s)',
        desc: 'Inspirez 4s, retenez 4s et expirez doucement 6s pour apaiser votre système nerveux.',
      },
      'neck-stretch': {
        title: 'Étirement nuque et épaules',
        desc: 'Relâchez les épaules, inclinez doucement la tête de chaque côté 15s et tournez les poignets.',
      },
      hydrate: {
        title: 'Levez-vous et buvez de l’eau',
        desc: 'Éloignez-vous du bureau, faites quelques pas et buvez un grand verre d’eau loin du téléphone.',
      },
      'posture-reset': {
        title: 'Décompression dorsale',
        desc: 'Tenez-vous debout, entrelacez vos doigts au-dessus de la tête et étirez-vous 30 secondes.',
      },
    },

    drawerTitle: 'Connaissance de Soi & Historique',
    drawerSubtitleSingle: '100% local dans le navigateur (1 session)',
    drawerSubtitlePlural: '100% local dans le navigateur ({n} sessions)',
    batteryTitle: 'Batterie Cognitive du Jour',
    batteryFresh: 'Pleine capacité',
    batteryBalanced: 'Rythme durable',
    batteryRecharge: 'Temps de ralentir',
    batterySummary: (f, b) => `${f} min de focus aujourd’hui sur un budget durable de ${b} min.`,
    tabHistory: 'Historique',
    tabHeatmap: 'Carte Cognitive',
    emptyHistoryTitle: 'Aucune session terminée.',
    emptyHistoryDesc: 'Terminez un cycle pour enregistrer votre énergie, contexte et temps de flow.',
    heatmapIntro: 'Croise les moments de la journée avec vos catégories pour révéler vos pics de flow.',
    clearHistoryBtn: 'Effacer l’historique local',
    timeSlots: {
      morning: 'Matin',
      afternoon: 'Après-midi',
      evening: 'Soir',
      night: 'Nuit',
    },

    copilotBurnoutTitle: 'Protection contre la fatigue',
    copilotBurnoutMsg: 'Vos 2 derniers blocs se sont terminés en fatigue. Un Micro-Pomodoro (10m) doux est idéal maintenant.',
    copilotPeakTitle: 'Fenêtre de pic de flow détectée',
    copilotPeakMsg: (m, c, s, r) =>
      `Vous prolongez souvent +${m} min en ${c} le ${s.toLowerCase()} (${r}). Un bloc de 35 min correspond à votre rythme.`,

    desktopSectionTitle: 'App Desktop & Mises à jour',
    globalShortcutLabel: 'Raccourci global (Parking Mental)',
    globalShortcutDesc: 'Affiche la fenêtre et ouvre le Parking Mental depuis n’importe où.',
    globalShortcutActive: 'Actif',
    globalShortcutDisabled: 'Désactivé',
    globalShortcutConflict: 'Conflit de raccourci — une autre app utilise déjà cette combinaison.',
    appUpdatesLabel: 'Mises à jour',
    currentVersionLabel: 'Version actuelle',
    checkUpdatesBtn: 'Vérifier les mises à jour',
    checkingUpdates: 'Vérification...',
    upToDateLabel: 'Vous utilisez la dernière version.',
    updateAvailableLabel: 'Mise à jour disponible',
    downloadRestartBtn: 'Télécharger et redémarrer',
    downloadingUpdate: 'Téléchargement...',
    restartingApp: 'Redémarrage...',
    updaterUnconfigured: 'Mises à jour automatiques inactives dans cette version locale.',
    updaterCheckError: 'Impossible de vérifier les mises à jour.',
    openReleasesLink: 'Voir les versions sur GitHub',
    compactModeLabel: 'Mode compact',
    expandModeLabel: 'Agrandir la fenêtre',
    pinOnTopLabel: 'Épingler',
    pinnedOnTopLabel: 'Épinglé',
  },

  es: {
    appName: 'Pomodoro Adaptativo',
    tagline: 'Compañero de Flow',
    footerLeft: 'Compañero de Energía y Flow • 100% Local-First',
    footerRight: 'Sin vigilancia • Sin alarmas bruscas',
    installApp: 'Instalar app',
    insightsBtn: 'Insights',
    layoutLabel: 'Diseño',
    settingsLabel: 'Ajustes',
    soundCuesLabel: 'Señales sonoras',
    notifyLabel: 'Notificaciones',
    keepAwakeLabel: 'Mantener la pantalla encendida en el foco',
    notifyBlocked: 'Las notificaciones están bloqueadas. Permítelas en los ajustes del navegador o del sistema.',
    notifyFocusTitle: 'Foco completado',
    notifyFocusBody: 'Ha empezado el tiempo de flow. Descansa cuando quieras.',
    notifyBreakTitle: 'Fin del descanso',
    notifyBreakBody: 'Listo para el siguiente ciclo.',
    focusDurationLabel: 'Duración del foco',
    layoutHints: {
      calm: 'Pantalla simple, con todo a la vista.',
      jarvis: 'El temporizador dentro de anillos orbitales animados.',
      zen: 'Solo lo esencial: el resto se atenúa durante el foco.',
    },
    layouts: {
      calm: 'Sereno',
      jarvis: 'HUD Orbital',
      zen: 'Zen',
    },

    checkInEyebrow: 'Check-in de Energía y Contexto',
    checkInTitle: '¿Cómo está tu energía ahora?',
    checkInSubtitle: 'Elige el contexto y toca tu nivel de energía para empezar en 1 clic.',
    sessionContextLabel: 'Actividad de enfoque',
    energyLevelLabel: 'Nivel de energía actual',
    audioTabLabel: 'Audio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Energía automática',
    autoEnergyToggleDesc:
      'Infiere tu ritmo por el uso del temporizador (flow extra, pausas, encadenado) y oculta las tarjetas manuales.',
    autoEnergyOverrideBtn: 'Ajustar',
    autoEnergyReasons: {
      recent_fatigue: 'Ritmo suave tras fatiga',
      chained_recovery: 'Retomando el impulso',
      recent_flow: 'Manteniendo el impulso de flow',
      time_slot_peak: 'Ventana pico a esta hora',
      baseline: 'Ritmo equilibrado',
    },
    moodThemeLabel: 'Ambiente y Colores',
    languageLabel: 'Idioma',
    moodThemes: {
      daylight: 'Luz de Día',
      dawn: 'Cielo Suave',
      forest: 'Bosque',
      sunset: 'Atardecer',
      ocean: 'Noche',
    },
    customizeBtn: 'Personalizar',
    cycleShort: 'Ciclo',
    intentionPlaceholder: 'Intención opcional para este bloque (ej: refactorizar autenticación)...',
    customDurationHint: 'Duración Media / Alta (Baja mantiene Micro-Pomodoro 10m):',
    reactiveAudioLabel: 'Audio generativo reactivo',
    freeRadioLabel: 'Radio focus gratuita',
    offlineBadge: 'Sin conexión',
    onlineBadge: 'Requiere internet',
    applySuggestion: 'Aplicar sugerencia →',
    startCta: 'Iniciar →',
    focusAbbr: 'foco',
    breakAbbr: 'pausa',

    contexts: {
      code: 'Código',
      study: 'Estudio',
      writing: 'Escritura',
      other: 'Otro',
    },

    energy: {
      low: {
        label: 'Baja',
        badge: 'Micro-Pomodoro',
        desc: 'Inicio suave para vencer la inercia sin saturarte.',
      },
      medium: {
        label: 'Media',
        badge: 'Ciclo Estándar',
        desc: 'Ritmo equilibrado para trabajo constante.',
      },
      high: {
        label: 'Alta',
        badge: 'Foco Profundo',
        desc: 'Listo para sumergirte — la prórroga silenciosa protege tu flow.',
      },
    },

    energyPrefix: 'Energía',
    flowBadge: 'Prórroga Silenciosa (Flow)',
    pausedLabel: 'En pausa',
    flowExtraLabel: 'Tiempo extra en flow',
    focusingLabel: 'En foco',
    totalFocused: 'Total enfocado',
    goalLabel: 'Meta',
    flowBannerTitle: 'Tu ciclo terminó sin alarmas bruscas para proteger tu estado de flow.',
    flowBannerBreakPrefix: 'Al terminar ahora, tu pausa proporcional (5:1) será de',
    flowSoftCeiling: 'Recordatorio amable: llevas más de 30 min en prórroga — considera una pausa reparadora pronto.',
    focusBannerPrefix: 'Al llegar a 00:00, el modo flow entra en silencio. Pausa estimada:',
    focusBannerSuffix: '',
    pauseBtn: 'Pausar',
    resumeBtn: 'Reanudar',
    finishFlowBtn: 'Cerrar Flow y Descansar',
    finishFocusBtn: 'Terminar y Descansar',
    cancelSessionAria: 'Cancelar sesión',
    parkThoughtBtn: 'Aparcar pensamiento',
    miniPlayerOpen: 'Mini-reproductor',
    miniPlayerClose: 'Cerrar mini-reproductor',

    soundscapeStatusFlow: 'Textura profunda (Flow)',
    soundscapeStatusClosing: 'Señal suave de cierre',
    soundscapeStatusActive: 'Activo',
    soundscapes: {
      off: 'Silencio',
      forest: 'Bosque (grabado)',
      rain_light: 'Lluvia Suave',
      rain_heavy: 'Lluvia Fuerte',
      brown: 'Viento Suave',
      ocean: 'Olas del Mar',
    },
    musicTitle: 'Mi playlist',
    musicHint: 'Importa tus propios archivos de audio. Se quedan en este dispositivo, suenan durante el foco y se pausan en los descansos. Usa solo música que tengas derecho a escuchar.',
    musicImport: 'Importar música',
    musicRemove: 'Eliminar',
    musicError: 'No se pudo guardar o reproducir ese archivo.',
    volumeLabel: 'Volumen',
    reloadBtn: 'Actualizar',
    externalSitesLabel: 'Abrir en el sitio oficial (gratis):',
    radioAttribution: 'Los streams y la música pertenecen a sus respectivas emisoras. Esta app no los aloja ni está afiliada a ellas.',

    parkingTitle: 'Estacionamiento Mental',
    parkingPlaceholder: 'Deja aquí el pensamiento y vuelve al flow...',
    parkingHint: 'Reaparecerá solo en tu próxima pausa.',
    parkingSave: 'Guardar',
    parkingCapturedHint: 'Capturados durante el foco',

    breakBadge: 'Pausa Activa y Reparadora',
    breakSummaryFocused: 'Te enfocaste durante',
    breakSummaryFlow: 'de flow',
    breakSummaryRatio: 'Pausa calculada en proporción 5:1.',
    microMissionEyebrow: 'Micro-misión anti-scroll',
    swapMissionBtn: 'Cambiar',
    eyeCountdownPrefix: 'Mira a lo lejos:',
    eyeRestDone: '¡Vista descansada!',
    eyeRestStartBtn: 'Contar 20 segundos',
    missionDoneLabel: 'Misión completada',
    missionMarkDoneBtn: 'Marcar como hecha',
    feelingPrompt: '¿Cómo terminaste este bloque?',
    feelings: {
      drained: 'Agotado',
      steady: 'Estable',
      energized: 'Energizado',
    },
    resumeBreakBtn: 'Reanudar pausa',
    newCycleBtn: 'Nuevo ciclo',

    breathDone: 'Listo',
    breathDoneMsg: 'Respiración completada. Disfruta la calma.',
    breathIdleMsg: 'Ritmo 4-4-6 para relajarte en 60 segundos',
    breathInspire: 'Inhala lentamente',
    breathHold: 'Sostén suavemente',
    breathExpire: 'Exhala soltando los hombros',
    breathPause: 'Pausar guía',
    breathContinue: 'Continuar',
    breathStart: 'Iniciar respiración',
    breathReset: 'Reiniciar',

    missions: {
      'eye-20-20-20': {
        title: 'Regla 20-20-20 para la vista',
        desc: 'Aparta la vista de la pantalla y mira un punto a al menos 6 metros durante 20 segundos.',
      },
      'breathing-60s': {
        title: 'Respiración guiada (60s)',
        desc: 'Inhala 4s, mantén 4s y exhala suavemente 6s para calmar el sistema nervioso.',
      },
      'neck-stretch': {
        title: 'Estiramiento cervical y hombros',
        desc: 'Relaja los hombros, inclina la cabeza suavemente a cada lado 15s y rota las muñecas.',
      },
      hydrate: {
        title: 'Levántate y bebe agua',
        desc: 'Aléjate del escritorio, da unos pasos y bebe un vaso de agua lejos del teléfono.',
      },
      'posture-reset': {
        title: 'Descompresión de columna',
        desc: 'Ponte de pie, entrelaza los dedos sobre la cabeza y estírate profundamente 30 segundos.',
      },
    },

    drawerTitle: 'Autoconocimiento e Historial',
    drawerSubtitleSingle: '100% local en tu navegador (1 sesión)',
    drawerSubtitlePlural: '100% local en tu navegador ({n} sesiones)',
    batteryTitle: 'Batería Cognitiva de Hoy',
    batteryFresh: 'Capacidad plena',
    batteryBalanced: 'Ritmo sostenible',
    batteryRecharge: 'Hora de desacelerar',
    batterySummary: (f, b) => `${f} min enfocados hoy de una meta sostenible de ${b} min.`,
    tabHistory: 'Historial',
    tabHeatmap: 'Mapa Cognitivo',
    emptyHistoryTitle: 'Aún no hay sesiones completadas.',
    emptyHistoryDesc: 'Completa un ciclo de foco para registrar energía, contexto y tiempo en flow.',
    heatmapIntro: 'Cruza tus horarios del día con cada categoría para revelar tus momentos pico de flow.',
    clearHistoryBtn: 'Limpiar historial local',
    timeSlots: {
      morning: 'Mañana',
      afternoon: 'Tarde',
      evening: 'Noche',
      night: 'Madrugada',
    },

    copilotBurnoutTitle: 'Protección contra el desgaste',
    copilotBurnoutMsg: 'Tus últimos 2 bloques terminaron con cansancio. Prueba un Micro-Pomodoro (10m) suave ahora.',
    copilotPeakTitle: 'Ventana pico de flow detectada',
    copilotPeakMsg: (m, c, s, r) =>
      `Sueles extender +${m} min de flow en ${c} durante la ${s.toLowerCase()} (${r}). Un bloque de 35 min encaja bien ahora.`,

    desktopSectionTitle: 'App de Escritorio y Actualizaciones',
    globalShortcutLabel: 'Atajo global (Estacionamiento)',
    globalShortcutDesc: 'Trae la ventana al frente y abre el Estacionamiento Mental desde cualquier lugar.',
    globalShortcutActive: 'Activo',
    globalShortcutDisabled: 'Desactivado',
    globalShortcutConflict: 'Conflicto de atajo — otra app ya usa esta combinación.',
    appUpdatesLabel: 'Actualizaciones',
    currentVersionLabel: 'Versión actual',
    checkUpdatesBtn: 'Buscar actualizaciones',
    checkingUpdates: 'Comprobando...',
    upToDateLabel: 'Tienes la versión más reciente.',
    updateAvailableLabel: 'Actualización disponible',
    downloadRestartBtn: 'Descargar y reiniciar',
    downloadingUpdate: 'Descargando actualización...',
    restartingApp: 'Reiniciando...',
    updaterUnconfigured: 'Las actualizaciones automáticas están desactivadas en esta compilación local.',
    updaterCheckError: 'No se pudieron comprobar las actualizaciones ahora.',
    openReleasesLink: 'Ver lanzamientos en GitHub',
    compactModeLabel: 'Modo compacto',
    expandModeLabel: 'Ampliar ventana',
    pinOnTopLabel: 'Fijar arriba',
    pinnedOnTopLabel: 'Fijado',
  },

  de: {
    appName: 'Adaptiver Pomodoro',
    tagline: 'Fokus-Begleiter',
    footerLeft: 'Energie- & Flow-Begleiter • 100% Lokal',
    footerRight: 'Kein Tracking • Keine schrillen Alarme',
    installApp: 'App installieren',
    insightsBtn: 'Einblicke',
    layoutLabel: 'Layout',
    settingsLabel: 'Einstellungen',
    soundCuesLabel: 'Signaltöne',
    notifyLabel: 'Benachrichtigungen',
    keepAwakeLabel: 'Bildschirm im Fokus eingeschaltet lassen',
    notifyBlocked: 'Benachrichtigungen sind blockiert. Erlauben Sie sie in den Browser- oder Systemeinstellungen.',
    notifyFocusTitle: 'Fokus beendet',
    notifyFocusBody: 'Die Flow-Zeit hat begonnen. Machen Sie Pause, wenn Sie möchten.',
    notifyBreakTitle: 'Pause beendet',
    notifyBreakBody: 'Bereit für den nächsten Zyklus.',
    focusDurationLabel: 'Fokusdauer',
    layoutHints: {
      calm: 'Einfache Ansicht, alles im Blick.',
      jarvis: 'Der Timer in animierten Umlaufringen.',
      zen: 'Nur das Wesentliche: Der Rest verblasst beim Fokus.',
    },
    layouts: {
      calm: 'Ruhig',
      jarvis: 'Orbital HUD',
      zen: 'Zen',
    },

    checkInEyebrow: 'Energie- & Kontext-Check-in',
    checkInTitle: 'Wie ist deine Energie gerade?',
    checkInSubtitle: 'Kontext wählen und Energie antippen — Start mit 1 Klick.',
    sessionContextLabel: 'Fokus-Aktivität',
    energyLevelLabel: 'Aktuelles Energielevel',
    audioTabLabel: 'Audio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Automatische Energie',
    autoEnergyToggleDesc:
      'Erkennt deinen Rhythmus am Timer-Verhalten (Flow-Verlängerung, Pausen, Serie) und blendet manuelle Karten aus.',
    autoEnergyOverrideBtn: 'Anpassen',
    autoEnergyReasons: {
      recent_fatigue: 'Sanftes Tempo nach Ermüdung',
      chained_recovery: 'Schwung aufnehmen',
      recent_flow: 'Im Flow-Schwung bleiben',
      time_slot_peak: 'Spitzenzeit für diese Stunde',
      baseline: 'Ausgewogener Rhythmus',
    },
    moodThemeLabel: 'Stimmung & Farben',
    languageLabel: 'Sprache',
    moodThemes: {
      daylight: 'Tageslicht',
      dawn: 'Sanfter Himmel',
      forest: 'Wald',
      sunset: 'Abendrot',
      ocean: 'Mitternacht',
    },
    customizeBtn: 'Anpassen',
    cycleShort: 'Zyklus',
    intentionPlaceholder: 'Optionale Intention (z. B. Auth-Hook refaktorieren)...',
    customDurationHint: 'Dauer Mittel / Hoch (Niedrig bleibt 10m Micro-Pomodoro):',
    reactiveAudioLabel: 'Reaktives generatives Audio',
    freeRadioLabel: 'Kostenloses Fokus-Radio',
    offlineBadge: 'Offline',
    onlineBadge: 'Internet nötig',
    applySuggestion: 'Vorschlag anwenden →',
    startCta: 'Start →',
    focusAbbr: 'Fokus',
    breakAbbr: 'Pause',

    contexts: {
      code: 'Code',
      study: 'Lernen',
      writing: 'Schreiben',
      other: 'Sonstiges',
    },

    energy: {
      low: {
        label: 'Niedrig',
        badge: 'Micro-Pomodoro',
        desc: 'Sanfter Einstieg ohne Überforderung.',
      },
      medium: {
        label: 'Mittel',
        badge: 'Standardzyklus',
        desc: 'Ausgewogener Rhythmus für stetige Arbeit.',
      },
      high: {
        label: 'Hoch',
        badge: 'Tiefer Fokus',
        desc: 'Bereit zum Eintauchen — stille Verlängerung schützt deinen Flow.',
      },
    },

    energyPrefix: 'Energie',
    flowBadge: 'Stille Verlängerung (Flow)',
    pausedLabel: 'Pausiert',
    flowExtraLabel: 'Zusätzliche Flow-Zeit',
    focusingLabel: 'Im Fokus',
    totalFocused: 'Gesamt fokussiert',
    goalLabel: 'Ziel',
    flowBannerTitle: 'Dein Zyklus endete ohne schrillen Alarm, um deinen Flow zu schützen.',
    flowBannerBreakPrefix: 'Wenn du jetzt beendest, beträgt deine proportionale Pause (5:1)',
    flowSoftCeiling: 'Sanfter Hinweis: Über 30 Min. Verlängerung — gönne dir bald eine erholsame Pause.',
    focusBannerPrefix: 'Bei 00:00 startet der Flow-Modus lautlos. Geschätzte Pause:',
    focusBannerSuffix: '',
    pauseBtn: 'Pause',
    resumeBtn: 'Weiter',
    finishFlowBtn: 'Flow beenden & Pause',
    finishFocusBtn: 'Beenden & Pause',
    cancelSessionAria: 'Sitzung abbrechen',
    parkThoughtBtn: 'Gedanken parken',
    miniPlayerOpen: 'Mini-Player',
    miniPlayerClose: 'Mini-Player schließen',

    soundscapeStatusFlow: 'Tiefe Textur (Flow)',
    soundscapeStatusClosing: 'Sanftes Ausklingen',
    soundscapeStatusActive: 'Aktiv',
    soundscapes: {
      off: 'Stille',
      forest: 'Wald (Aufnahme)',
      rain_light: 'Leichter Regen',
      rain_heavy: 'Starker Regen',
      brown: 'Sanfter Wind',
      ocean: 'Meeresrauschen',
    },
    musicTitle: 'Meine Playlist',
    musicHint: 'Importiere eigene Audiodateien. Sie bleiben auf diesem Gerät, laufen während der Fokuszeit und pausieren in den Pausen. Verwende nur Musik, die du hören darfst.',
    musicImport: 'Musik importieren',
    musicRemove: 'Entfernen',
    musicError: 'Die Datei konnte nicht gespeichert oder abgespielt werden.',
    volumeLabel: 'Lautstärke',
    reloadBtn: 'Neu laden',
    externalSitesLabel: 'Auf der offiziellen Seite öffnen (kostenlos):',
    radioAttribution: 'Streams und Musik gehören den jeweiligen Sendern. Diese App hostet sie nicht und ist nicht mit ihnen verbunden.',

    parkingTitle: 'Gedanken-Parkplatz',
    parkingPlaceholder: 'Gedanken kurz ablegen und zurück in den Flow...',
    parkingHint: 'Erscheint erst in deiner nächsten Pause wieder.',
    parkingSave: 'Speichern',
    parkingCapturedHint: 'Während des Fokus notiert',

    breakBadge: 'Aktive Erholungspause',
    breakSummaryFocused: 'Fokussiert für',
    breakSummaryFlow: 'Flow',
    breakSummaryRatio: 'Pause im Verhältnis 5:1 berechnet.',
    microMissionEyebrow: 'Anti-Scroll Mikro-Mission',
    swapMissionBtn: 'Wechseln',
    eyeCountdownPrefix: 'In die Ferne blicken:',
    eyeRestDone: 'Augen entspannt!',
    eyeRestStartBtn: '20 Sekunden zählen',
    missionDoneLabel: 'Mission erledigt',
    missionMarkDoneBtn: 'Als erledigt markieren',
    feelingPrompt: 'Wie fühlst du dich nach diesem Block?',
    feelings: {
      drained: 'Erschöpft',
      steady: 'Stabil',
      energized: 'Energiegeladen',
    },
    resumeBreakBtn: 'Pause fortsetzen',
    newCycleBtn: 'Neuer Zyklus',

    breathDone: 'Fertig',
    breathDoneMsg: 'Atemübung beendet. Genieße die Ruhe.',
    breathIdleMsg: '4-4-6 Rhythmus zum Entspannen in 60 Sekunden',
    breathInspire: 'Langsam einatmen',
    breathHold: 'Sanft halten',
    breathExpire: 'Ausatmen & Schultern lösen',
    breathPause: 'Pausieren',
    breathContinue: 'Weiter',
    breathStart: 'Atmung starten',
    breathReset: 'Zurücksetzen',

    missions: {
      'eye-20-20-20': {
        title: '20-20-20 Augenregel',
        desc: 'Blicke vom Bildschirm weg auf einen Punkt in mindestens 6 Metern Entfernung für 20 Sekunden.',
      },
      'breathing-60s': {
        title: 'Geführtes Atmen (60s)',
        desc: '4s einatmen, 4s halten und 6s sanft ausatmen, um das Nervensystem zu beruhigen.',
      },
      'neck-stretch': {
        title: 'Nacken & Schultern dehnen',
        desc: 'Schultern entspannt sinken lassen, Kopf je 15s sanft zur Seite neigen und Handgelenke kreisen.',
      },
      hydrate: {
        title: 'Aufstehen & Wasser trinken',
        desc: 'Steh kurz auf, mach ein paar Schritte und trink ein Glas Wasser fernab vom Handy.',
      },
      'posture-reset': {
        title: 'Wirbelsäule strecken',
        desc: 'Aufrecht hinstellen, Finger über dem Kopf verschränken und 30 Sekunden tief strecken.',
      },
    },

    drawerTitle: 'Selbsterkenntnis & Verlauf',
    drawerSubtitleSingle: '100% lokal im Browser (1 Sitzung)',
    drawerSubtitlePlural: '100% lokal im Browser ({n} Sitzungen)',
    batteryTitle: 'Heutige kognitive Batterie',
    batteryFresh: 'Volle Kapazität',
    batteryBalanced: 'Nachhaltiges Tempo',
    batteryRecharge: 'Zeit zum Aufladen',
    batterySummary: (f, b) => `${f} Min. heute fokussiert von einem nachhaltigen Ziel von ${b} Min.`,
    tabHistory: 'Verlauf',
    tabHeatmap: 'Kognitive Karte',
    emptyHistoryTitle: 'Noch keine Sitzungen abgeschlossen.',
    emptyHistoryDesc: 'Schließe einen Fokuszyklus ab, um Energie, Kontext und Flow-Zeit zu erfassen.',
    heatmapIntro: 'Verknüpft Tageszeiten mit deinen Kategorien und zeigt deine besten Flow-Phasen.',
    clearHistoryBtn: 'Lokalen Verlauf löschen',
    timeSlots: {
      morning: 'Morgen',
      afternoon: 'Nachmittag',
      evening: 'Abend',
      night: 'Nacht',
    },

    copilotBurnoutTitle: 'Schutz vor Erschöpfung',
    copilotBurnoutMsg: 'Deine letzten 2 Blöcke endeten erschöpft. Ein sanfter 10m Micro-Pomodoro hält den Rhythmus leicht.',
    copilotPeakTitle: 'Flow-Hochphase erkannt',
    copilotPeakMsg: (m, c, s, r) =>
      `Bei ${c} am ${s} (${r}) verlängerst du oft um +${m} Min. Ein 35-Min.-Block passt jetzt gut.`,

    desktopSectionTitle: 'Desktop-App & Updates',
    globalShortcutLabel: 'Globales Kürzel (Gedanken-Parkplatz)',
    globalShortcutDesc: 'Holt das Fenster nach vorn und öffnet den Gedanken-Parkplatz überall.',
    globalShortcutActive: 'Aktiv',
    globalShortcutDisabled: 'Pausiert',
    globalShortcutConflict: 'Kürzelkonflikt — eine andere App nutzt diese Kombination bereits.',
    appUpdatesLabel: 'App-Updates',
    currentVersionLabel: 'Aktuelle Version',
    checkUpdatesBtn: 'Nach Updates suchen',
    checkingUpdates: 'Suche...',
    upToDateLabel: 'Du nutzt die neueste Version.',
    updateAvailableLabel: 'Update verfügbar',
    downloadRestartBtn: 'Laden & neu starten',
    downloadingUpdate: 'Update wird geladen...',
    restartingApp: 'Neustart...',
    updaterUnconfigured: 'Automatische Updates sind in diesem lokalen Build deaktiviert.',
    updaterCheckError: 'Updates konnten derzeit nicht geprüft werden.',
    openReleasesLink: 'GitHub Releases öffnen',
    compactModeLabel: 'Kompaktmodus',
    expandModeLabel: 'Fenster vergrößern',
    pinOnTopLabel: 'Oben anheften',
    pinnedOnTopLabel: 'Angeheftet',
  },

  lb: {
    appName: 'Adaptive Pomodoro',
    tagline: 'Fokus-Begleeder',
    footerLeft: 'Energie- & Flow-Begleeder • 100% Lokal',
    footerRight: 'Keng Iwwerwaachung • Keng haart Alarmer',
    installApp: 'App installéieren',
    insightsBtn: 'Ablécker',
    layoutLabel: 'Layout',
    settingsLabel: 'Astellungen',
    soundCuesLabel: 'Tounsignaler',
    notifyLabel: 'Notifikatiounen',
    keepAwakeLabel: 'Écran beim Fokus un loossen',
    notifyBlocked: 'D’Notifikatioune si blockéiert. Erlaabt se an den Astellunge vum Browser oder System.',
    notifyFocusTitle: 'Fokus fäerdeg',
    notifyFocusBody: 'D’Flow-Zäit huet ugefaang. Maacht Paus, wann Dir wëllt.',
    notifyBreakTitle: 'Paus eriwwer',
    notifyBreakBody: 'Prett fir den nächste Zyklus.',
    focusDurationLabel: 'Fokusdauer',
    layoutHints: {
      calm: 'Einfach Usiicht, alles am Bléck.',
      jarvis: 'Den Timer an animéierte Réng.',
      zen: 'Nëmmen dat Wesentlecht: de Rescht verblatzt beim Fokus.',
    },
    layouts: {
      calm: 'Roueg',
      jarvis: 'Orbital HUD',
      zen: 'Zen',
    },

    checkInEyebrow: 'Energie- & Kontext-Check-in',
    checkInTitle: 'Wéi ass deng Energie elo?',
    checkInSubtitle: 'Wiel de Kontext an tipp op deng Energie fir mat 1 Klick ze starten.',
    sessionContextLabel: 'Fokus-Aktivitéit',
    energyLevelLabel: 'Aktuellt Energieniveau',
    audioTabLabel: 'Audio',
    autoEnergyBadge: 'Auto',
    autoEnergyToggleLabel: 'Automatesch Energie',
    autoEnergyToggleDesc:
      'Erkennt däi Rhythmus iwwer den Timer (Flow-Verlängerung, Pausen, Serie) a verstoppt manuell Kaarten.',
    autoEnergyOverrideBtn: 'Upassen',
    autoEnergyReasons: {
      recent_fatigue: 'Rouege Rhythmus no Middegkeet',
      chained_recovery: 'Rëm a Schwong kommen',
      recent_flow: 'Am Flow-Schwong bleiwen',
      time_slot_peak: 'Spëtzenzäit fir dës Auerzäit',
      baseline: 'Ausgeglachene Rhythmus',
    },
    moodThemeLabel: 'Stëmmung & Faarwen',
    languageLabel: 'Sprooch',
    moodThemes: {
      daylight: 'Dagesliicht',
      dawn: 'Mëllen Himmel',
      forest: 'Bësch',
      sunset: 'Sonnenënnergang',
      ocean: 'Mëtternuecht',
    },
    customizeBtn: 'Upassen',
    cycleShort: 'Zyklus',
    intentionPlaceholder: 'Optional Intentioun (z. B. Auth-Hook refaktoréieren)...',
    customDurationHint: 'Dauer Mëttel / Héich (Niddreg hält 10m Micro-Pomodoro):',
    reactiveAudioLabel: 'Reaktiven generativen Audio',
    freeRadioLabel: 'Gratis Fokus-Radio',
    offlineBadge: 'Offline',
    onlineBadge: 'Brauch Internet',
    applySuggestion: 'Virschlag uwenden →',
    startCta: 'Starten →',
    focusAbbr: 'Fokus',
    breakAbbr: 'Paus',

    contexts: {
      code: 'Code',
      study: 'Léieren',
      writing: 'Schreiwen',
      other: 'Aneres',
    },

    energy: {
      low: {
        label: 'Niddreg',
        badge: 'Micro-Pomodoro',
        desc: 'Liichten Ufank fir d’Inertie ouni Stress ze iwwerwannen.',
      },
      medium: {
        label: 'Mëttel',
        badge: 'Standard-Zyklus',
        desc: 'Ausgeglachene Rhythmus fir stänneg Aarbecht.',
      },
      high: {
        label: 'Héich',
        badge: 'Déiwe Fokus',
        desc: 'Bereet fir anzedauchen — déi roueg Verlängerung schützt däi Flow.',
      },
    },

    energyPrefix: 'Energie',
    flowBadge: 'Roueg Verlängerung (Flow)',
    pausedLabel: 'Pauséiert',
    flowExtraLabel: 'Extra Zäit am Flow',
    focusingLabel: 'Am Fokus',
    totalFocused: 'Total fokusséiert',
    goalLabel: 'Zil',
    flowBannerTitle: 'Däin Zyklus ass ouni haarten Alarm op en Enn gaangen, fir däi Flow ze schützen.',
    flowBannerBreakPrefix: 'Wann s du elo ophäls, ass deng proportional Paus (5:1)',
    flowSoftCeiling: 'Sanften Hiwäis: Iwwer 30 Min. Verlängerung — huel geschwënn eng erhuelsam Paus.',
    focusBannerPrefix: 'Bei 00:00 start de Flow-Modus roueg. Geschate Paus:',
    focusBannerSuffix: '',
    pauseBtn: 'Paus',
    resumeBtn: 'Weider',
    finishFlowBtn: 'Flow ophalen & Paus',
    finishFocusBtn: 'Ophalen & Paus',
    cancelSessionAria: 'Sessioun ofbriechen',
    parkThoughtBtn: 'Gedanke parken',
    miniPlayerOpen: 'Mini-Player',
    miniPlayerClose: 'Mini-Player zoumaachen',

    soundscapeStatusFlow: 'Déif Textur (Flow)',
    soundscapeStatusClosing: 'Sanft Ofschloss-Signal',
    soundscapeStatusActive: 'Aktiv',
    soundscapes: {
      off: 'Rou',
      forest: 'Bësch (Opnam)',
      rain_light: 'Liichte Reen',
      rain_heavy: 'Staarke Reen',
      brown: 'Sagte Wind',
      ocean: 'Mieresrauschen',
    },
    musicTitle: 'Meng Playlist',
    musicHint: 'Importéiert Är eege Audiofichieren. Si bleiwen op dësem Apparat, lafe beim Fokus an halen an de Pausen un. Benotzt nëmme Musek, déi Dir däerft lauschteren.',
    musicImport: 'Musek importéieren',
    musicRemove: 'Ewechhuelen',
    musicError: 'De Fichier konnt net gespäichert oder ofgespillt ginn.',
    volumeLabel: 'Lautstäerkt',
    reloadBtn: 'Nei lueden',
    externalSitesLabel: 'Op der offizieller Säit opmaachen (gratis):',
    radioAttribution: 'D\'Streams an d\'Musek gehéieren de jeweilege Sender. Dës App hëscht se net a ass net mat hinnen verbonnen.',

    parkingTitle: 'Gedanke-Parking',
    parkingPlaceholder: 'Schreif de Gedanke kuerz hei an zréck an de Flow...',
    parkingHint: 'E kënnt eréischt an denger nächster Paus erëm.',
    parkingSave: 'Späicheren',
    parkingCapturedHint: 'Wärend dem Fokus notéiert',

    breakBadge: 'Aktiv Erhuelungspaus',
    breakSummaryFocused: 'Fokusséiert fir',
    breakSummaryFlow: 'Flow',
    breakSummaryRatio: 'Paus am Verhältnis 5:1 berechent.',
    microMissionEyebrow: 'Anti-Scroll Mikro-Missioun',
    swapMissionBtn: 'Wiesselen',
    eyeCountdownPrefix: 'Kuck an d’Wäit:',
    eyeRestDone: 'Aen erhuelt!',
    eyeRestStartBtn: '20 Sekonnen zielen',
    missionDoneLabel: 'Missioun fäerdeg',
    missionMarkDoneBtn: 'Als gemaach markéieren',
    feelingPrompt: 'Wéi fills du dech no dësem Block?',
    feelings: {
      drained: 'Erschöpft',
      steady: 'Stabil',
      energized: 'Voller Energie',
    },
    resumeBreakBtn: 'Paus weiderféieren',
    newCycleBtn: 'Neien Zyklus',

    breathDone: 'Fäerdeg',
    breathDoneMsg: 'Ootmung fäerdeg. Genéiss d’Rou.',
    breathIdleMsg: '4-4-6 Rhythmus fir an 60 Sekonnen ofzeschalten',
    breathInspire: 'Lues anootmen',
    breathHold: 'Sanft halen',
    breathExpire: 'Ausootmen & Schëllere lassloossen',
    breathPause: 'Pauséieren',
    breathContinue: 'Weider',
    breathStart: 'Ootmung starten',
    breathReset: 'Zrécksetzen',

    missions: {
      'eye-20-20-20': {
        title: '20-20-20 Aereegel',
        desc: 'Kuck vum Ecran ewech op e Punkt op mindestens 6 Meter Distanz fir 20 Sekonnen.',
      },
      'breathing-60s': {
        title: 'Geféiert Ootmung (60s)',
        desc: '4s anootmen, 4s halen a 6s sanft ausootmen fir däin Nervesystem ze berouegen.',
      },
      'neck-stretch': {
        title: 'Genéck & Schëllere strecken',
        desc: 'Looss d’Schëllere falen, leet de Kapp sanft 15s op all Säit a dréin d’Handgelenker.',
      },
      hydrate: {
        title: 'Opstoen & Waasser drénken',
        desc: 'Stéi kuerz op, maach e puer Schrëtt an drénk e Glas Waasser ewech vum Handy.',
      },
      'posture-reset': {
        title: 'Réck entlaaschten',
        desc: 'Stéi riicht, verschränk d’Fangeren iwwer dem Kapp a streck dech 30 Sekonnen déif.',
      },
    },

    drawerTitle: 'Selbsterkenntnis & Verlaf',
    drawerSubtitleSingle: '100% lokal am Browser (1 Sessioun)',
    drawerSubtitlePlural: '100% lokal am Browser ({n} Sessiounen)',
    batteryTitle: 'Kognitiv Batterie vun haut',
    batteryFresh: 'Voll Kapazitéit',
    batteryBalanced: 'Nohaltege Rhythmus',
    batteryRecharge: 'Zäit fir opzelueden',
    batterySummary: (f, b) => `${f} Min. haut fokusséiert vun engem nohaltege Budget vu ${b} Min.`,
    tabHistory: 'Verlaf',
    tabHeatmap: 'Kognitiv Kaart',
    emptyHistoryTitle: 'Nach keng Sessioun ofgeschloss.',
    emptyHistoryDesc: 'Maach e Fokus-Zyklus fäerdeg fir Energie, Kontext a Flow-Zäit ze späicheren.',
    heatmapIntro: 'Verbannt Dageszäite mat denge Kategorien fir deng bescht Flow-Zäiten ze weisen.',
    clearHistoryBtn: 'Lokale Verlaf läschen',
    timeSlots: {
      morning: 'Moies',
      afternoon: 'Mëttes',
      evening: 'Owes',
      night: 'Nuets',
    },

    copilotBurnoutTitle: 'Schutz géint Middegkeet',
    copilotBurnoutMsg: 'Deng lescht 2 Bléck ware midd. Probéier elo e liichte 10m Micro-Pomodoro.',
    copilotPeakTitle: 'Flow-Héichphase erkannt',
    copilotPeakMsg: (m, c, s, r) =>
      `Bei ${c} ${s.toLowerCase()} (${r}) verlängers du dacks ëm +${m} Min. E 35-Min.-Block passt elo gutt.`,

    desktopSectionTitle: 'Desktop-App & Updates',
    globalShortcutLabel: 'Global Ofkierzung (Gedanke-Parking)',
    globalShortcutDesc: 'Bréngt d’Fënster no vir an mécht de Gedanke-Parking vun iwwerall op.',
    globalShortcutActive: 'Aktiv',
    globalShortcutDisabled: 'Pauséiert',
    globalShortcutConflict: 'Ofkierzungskonflikt — eng aner App benotzt dës Kombinatioun schonn.',
    appUpdatesLabel: 'App-Updates',
    currentVersionLabel: 'Aktuell Versioun',
    checkUpdatesBtn: 'No Updates sichen',
    checkingUpdates: 'Sicht...',
    upToDateLabel: 'Du hues déi neist Versioun.',
    updateAvailableLabel: 'Update disponibel',
    downloadRestartBtn: 'Eroflueden & nei starten',
    downloadingUpdate: 'Update gëtt erofgelueden...',
    restartingApp: 'Start nei...',
    updaterUnconfigured: 'Automatesch Updates sinn an dësem lokale Build deaktivéiert.',
    updaterCheckError: 'Konnt elo net no Updates sichen.',
    openReleasesLink: 'GitHub Releases opmaachen',
    compactModeLabel: 'Kompaktmodus',
    expandModeLabel: 'Fënster vergréisseren',
    pinOnTopLabel: 'Uewen fixéieren',
    pinnedOnTopLabel: 'Fixéiert',
  },

  zh: {
    appName: '自适应番茄钟',
    tagline: '平静专注伙伴',
    footerLeft: '能量与心流伙伴 • 100% 本地优先',
    footerRight: '零监控 • 无刺耳闹铃',
    installApp: '安装应用',
    insightsBtn: '洞察',
    layoutLabel: '界面布局',
    settingsLabel: '设置',
    soundCuesLabel: '提示音',
    notifyLabel: '通知提醒',
    keepAwakeLabel: '专注时保持屏幕常亮',
    notifyBlocked: '通知已被拦截，请在浏览器或系统设置中允许通知。',
    notifyFocusTitle: '专注完成',
    notifyFocusBody: '已进入心流加时，准备好后随时开始休息。',
    notifyBreakTitle: '休息结束',
    notifyBreakBody: '准备好开启下一轮专注了。',
    focusDurationLabel: '专注时长',
    layoutHints: {
      calm: '简洁清晰，核心信息一目了然。',
      jarvis: '计时器置身于柔和旋转的轨道环中。',
      zen: '极简专注：其余元素在专注时自动淡出。',
    },
    layouts: {
      calm: '平静',
      jarvis: '轨道仪表',
      zen: '禅意',
    },

    checkInEyebrow: '能量与场景签到',
    checkInTitle: '你现在的精力如何？',
    checkInSubtitle: '选择任务类型与精力状态，一键开始专注。',
    sessionContextLabel: '专注场景',
    energyLevelLabel: '当前精力状态',
    audioTabLabel: '音频',
    autoEnergyBadge: '自动',
    autoEnergyToggleLabel: '自动精力追踪',
    autoEnergyToggleDesc:
      '根据计时器行为（心流加时、暂停次数、连续专注）自动推断节奏，隐藏手动选择卡片。',
    autoEnergyOverrideBtn: '调整',
    autoEnergyReasons: {
      recent_fatigue: '疲劳后切换轻缓节奏',
      chained_recovery: '正在找回专注势头',
      recent_flow: '延续心流状态',
      time_slot_peak: '当前时段为高效高峰',
      baseline: '平稳节奏',
    },
    moodThemeLabel: '氛围与配色',
    languageLabel: '语言',
    moodThemes: {
      daylight: '日光',
      dawn: '晴空',
      forest: '森林',
      sunset: '日落',
      ocean: '午夜',
    },
    customizeBtn: '自定义',
    cycleShort: '周期',
    intentionPlaceholder: '可选一句话目标（例如：重构登录逻辑）...',
    customDurationHint: '中/高精力时长（低精力保持 10 分钟微番茄）：',
    reactiveAudioLabel: '动态自然白噪音',
    freeRadioLabel: '免费专注电台',
    offlineBadge: '离线可用',
    onlineBadge: '需要联网',
    applySuggestion: '采纳建议 →',
    startCta: '开始 →',
    focusAbbr: '专注',
    breakAbbr: '休息',

    contexts: {
      code: '编程',
      study: '学习',
      writing: '写作',
      other: '其他',
    },

    energy: {
      low: {
        label: '低精力',
        badge: '微番茄',
        desc: '轻柔启动，克服拖延与启动阻力，不给自己太大压力。',
      },
      medium: {
        label: '中精力',
        badge: '标准周期',
        desc: '均衡节奏，适合持续稳定的日常工作。',
      },
      high: {
        label: '高精力',
        badge: '深度专注',
        desc: '状态极佳——无声加时模式自动守护你的心流。',
      },
    },

    energyPrefix: '精力',
    flowBadge: '无声加时（心流）',
    pausedLabel: '已暂停',
    flowExtraLabel: '额外心流时长',
    focusingLabel: '专注中',
    totalFocused: '累计专注',
    goalLabel: '目标',
    flowBannerTitle: '本轮已完成，不响刺耳闹铃，保护你的心流不被打断。',
    flowBannerBreakPrefix: '现在结束将按 5:1 比例获得休息时长：',
    flowSoftCeiling: '温和提醒：你已进入心流加时超过 30 分钟，建议稍后适当休息。',
    focusBannerPrefix: '倒计时归零后将自动进入无声心流加时。预计休息：',
    focusBannerSuffix: '',
    pauseBtn: '暂停',
    resumeBtn: '继续',
    finishFlowBtn: '结束心流并休息',
    finishFocusBtn: '完成并休息',
    cancelSessionAria: '取消本次专注',
    parkThoughtBtn: '暂存杂念',
    miniPlayerOpen: '迷你浮窗',
    miniPlayerClose: '关闭迷你浮窗',

    soundscapeStatusFlow: '深层氛围（心流）',
    soundscapeStatusClosing: '轻柔收尾提示',
    soundscapeStatusActive: '播放中',
    soundscapes: {
      off: '静音',
      forest: '自然森林（实录）',
      rain_light: '微雨',
      rain_heavy: '大雨',
      brown: '微风',
      ocean: '海浪',
    },
    musicTitle: '我的歌单',
    musicHint: '导入本地音频文件，仅保存在当前设备，专注时自动播放、休息时自动暂停。请仅使用你拥有收听权限的音乐。',
    musicImport: '导入音乐',
    musicRemove: '移除',
    musicError: '无法保存或播放该文件。',
    volumeLabel: '音量',
    reloadBtn: '重新加载',
    externalSitesLabel: '在官方网站免费收听：',
    radioAttribution: '音频流与音乐归各自电台所有。本应用不托管内容，且与上述平台无隶属关系。',

    parkingTitle: '灵感与杂念暂存箱',
    parkingPlaceholder: '把突然冒出的想法记在这里，马上回到专注...',
    parkingHint: '暂存内容只会在下一次休息时浮现。',
    parkingSave: '保存',
    parkingCapturedHint: '专注期间记录',

    breakBadge: '主动恢复休息',
    breakSummaryFocused: '你刚刚专注了',
    breakSummaryFlow: '心流',
    breakSummaryRatio: '休息时长按 5:1 比例自动换算。',
    microMissionEyebrow: '防刷手机微任务',
    swapMissionBtn: '换一个',
    eyeCountdownPrefix: '远眺放松：',
    eyeRestDone: '眼睛已放松！',
    eyeRestStartBtn: '计时 20 秒',
    missionDoneLabel: '已完成',
    missionMarkDoneBtn: '标记完成',
    feelingPrompt: '这一轮结束后感觉如何？',
    feelings: {
      drained: '疲惫',
      steady: '平稳',
      energized: '充沛',
    },
    resumeBreakBtn: '继续休息',
    newCycleBtn: '开始新一轮',

    breathDone: '完成',
    breathDoneMsg: '呼吸练习完成，享受片刻宁静。',
    breathIdleMsg: '4-4-6 呼吸节奏，60 秒放松身心',
    breathInspire: '缓慢吸气',
    breathHold: '轻轻屏息',
    breathExpire: '缓缓呼气，放松双肩',
    breathPause: '暂停引导',
    breathContinue: '继续',
    breathStart: '开始呼吸',
    breathReset: '重置',

    missions: {
      'eye-20-20-20': {
        title: '20-20-20 护眼法则',
        desc: '移开视线，眺望至少 6 米外的物体 20 秒，让眼部肌肉彻底放松。',
      },
      'breathing-60s': {
        title: '引导式呼吸（60 秒）',
        desc: '吸气 4 秒、轻屏 4 秒、缓呼 6 秒，帮助神经系统平静下来。',
      },
      'neck-stretch': {
        title: '肩颈舒展',
        desc: '双肩自然下沉远离耳朵，头部向左右各轻倾 15 秒，并活动手腕。',
      },
      hydrate: {
        title: '起身喝水',
        desc: '离开书桌走动几步，远离手机，慢慢喝完一整杯水。',
      },
      'posture-reset': {
        title: '脊柱伸展',
        desc: '起身站直，双手十指交叉举过头顶，深呼吸并向上舒展 30 秒。',
      },
    },

    drawerTitle: '自我洞察与历史记录',
    drawerSubtitleSingle: '100% 本地保存在浏览器中（1 次专注）',
    drawerSubtitlePlural: '100% 本地保存在浏览器中（{n} 次专注）',
    batteryTitle: '今日认知电量',
    batteryFresh: '电量充沛',
    batteryBalanced: '可持续节奏',
    batteryRecharge: '该充电休息了',
    batterySummary: (f, b) => `今日已专注 ${f} 分钟（建议每日可持续上限 ${b} 分钟）。`,
    tabHistory: '历史记录',
    tabHeatmap: '认知热力图',
    emptyHistoryTitle: '还没有已完成的专注记录。',
    emptyHistoryDesc: '完成一轮专注后，这里将记录精力、场景与心流加时。',
    heatmapIntro: '交叉统计不同时段与任务类型，帮你发现最容易进入深度心流的黄金时间。',
    clearHistoryBtn: '清空本地记录',
    timeSlots: {
      morning: '上午',
      afternoon: '下午',
      evening: '傍晚',
      night: '深夜',
    },

    copilotBurnoutTitle: '防过劳保护',
    copilotBurnoutMsg: '你最近 2 轮结束后都偏疲惫。试试轻松的 10 分钟微番茄，保持节奏不硬撑。',
    copilotPeakTitle: '检测到心流高峰时段',
    copilotPeakMsg: (m, c, s, r) =>
      `你在${s}（${r}）进行「${c}」时通常会额外进入 +${m} 分钟心流。现在很适合来一轮 35 分钟专注。`,

    desktopSectionTitle: '桌面应用与更新',
    globalShortcutLabel: '全局快捷键（杂念暂存箱）',
    globalShortcutDesc: '在任意界面呼出窗口并直接聚焦到杂念暂存箱。',
    globalShortcutActive: '已启用',
    globalShortcutDisabled: '已暂停',
    globalShortcutConflict: '快捷键冲突——其他应用已占用此组合，请在下方切换预设。',
    appUpdatesLabel: '应用更新',
    currentVersionLabel: '当前版本',
    checkUpdatesBtn: '检查更新',
    checkingUpdates: '检查中...',
    upToDateLabel: '当前已是最新版本。',
    updateAvailableLabel: '发现新版本',
    downloadRestartBtn: '下载并重启',
    downloadingUpdate: '正在下载更新...',
    restartingApp: '正在重启...',
    updaterUnconfigured: '当前本地构建未启用应用内自动更新。',
    updaterCheckError: '暂时无法检查更新。',
    openReleasesLink: '查看 GitHub Releases',
    compactModeLabel: '紧凑模式',
    expandModeLabel: '展开窗口',
    pinOnTopLabel: '窗口置顶',
    pinnedOnTopLabel: '已置顶',
  },
};

export function detectInitialLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const lang = (navigator.language || 'en').toLowerCase();
  if (lang.startsWith('zh')) return 'zh';
  if (lang.startsWith('pt')) return 'pt';
  if (lang.startsWith('lb')) return 'lb';
  if (lang.startsWith('de')) return 'de';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('es')) return 'es';
  return 'en';
}
