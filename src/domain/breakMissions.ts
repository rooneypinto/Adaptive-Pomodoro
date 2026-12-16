import type { BreakMission, ContextTag } from './types';

export const BREAK_MISSIONS: BreakMission[] = [
  {
    id: 'eye-20-20-20',
    type: 'eye_rest',
    title: 'Regra 20-20-20 para a visão',
    description:
      'Tire os olhos da tela e fixe o olhar em um ponto a pelo menos 6 metros de distância por 20 segundos.',
    durationSeconds: 20,
    recommendedFor: ['code', 'writing', 'study'],
  },
  {
    id: 'breathing-60s',
    type: 'breathing',
    title: 'Respiração guiada (60s)',
    description:
      'Inspire por 4s, segure por 4s e expire suavemente por 6s para desacelerar o sistema nervoso.',
    durationSeconds: 60,
    recommendedFor: ['admin', 'code', 'study', 'writing'],
  },
  {
    id: 'neck-stretch',
    type: 'stretch',
    title: 'Alongamento cervical e ombros',
    description:
      'Solte os ombros longe das orelhas, incline a cabeça suavemente para cada lado por 15 segundos e gire os punhos.',
    durationSeconds: 45,
    recommendedFor: ['code', 'writing'],
  },
  {
    id: 'hydrate',
    type: 'hydration',
    title: 'Levante-se e beba água',
    description:
      'Afaste-se da mesa, dê alguns passos e tome um copo cheio de água longe do celular.',
    durationSeconds: 45,
    recommendedFor: ['study', 'admin', 'code', 'writing'],
  },
  {
    id: 'posture-reset',
    type: 'posture',
    title: 'Descompressão de coluna',
    description:
      'Fique em pé, entrelace os dedos acima da cabeça e espreguice-se profundamente por 30 segundos.',
    durationSeconds: 30,
    recommendedFor: ['admin', 'study', 'writing'],
  },
];

/**
 * Returns missions prioritized for the given session context, followed by all other missions.
 */
export function getMissionsForContext(context: ContextTag): BreakMission[] {
  const prioritized = BREAK_MISSIONS.filter((m) =>
    m.recommendedFor.includes(context),
  );
  const rest = BREAK_MISSIONS.filter(
    (m) => !m.recommendedFor.includes(context),
  );
  return [...prioritized, ...rest];
}
