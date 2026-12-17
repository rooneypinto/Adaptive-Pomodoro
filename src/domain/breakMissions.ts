import type { BreakMission, BreakMissionCategory, ContextTag } from './types';

export const BREAK_MISSIONS: BreakMission[] = [
  // Hands & Wrists (typing & mouse strain relief)
  {
    id: 'wrist-flexor-extensor',
    type: 'hands',
    category: 'hands',
    title: 'Wrist & Forearm Release',
    description:
      'Extend one arm straight with palm up and gently pull fingers back for 15s, then flip palm down and gently press the back of the hand. Switch sides.',
    durationSeconds: 45,
    recommendedFor: ['code', 'writing', 'other'],
  },
  {
    id: 'prayer-tendon-glide',
    type: 'hands',
    category: 'hands',
    title: 'Prayer Palm Press & Wrist Stretch',
    description:
      'Press your palms together in front of your chest with forearms horizontal. Slowly lower your hands toward your waist until you feel a mild wrist stretch. Hold 10s, repeat 3×.',
    durationSeconds: 35,
    recommendedFor: ['code', 'writing'],
  },
  {
    id: 'finger-thumb-glides',
    type: 'hands',
    category: 'hands',
    title: 'Finger Spread & Hand Shakeout',
    description:
      'Spread all ten fingers wide for 5s, curl them into a loose hook fist, rotate your wrists slowly in both directions, and gently shake your hands loose.',
    durationSeconds: 30,
    recommendedFor: ['code', 'writing', 'study'],
  },

  // Arms, Shoulders & Neck
  {
    id: 'shoulder-rolls',
    type: 'arms',
    category: 'arms',
    title: 'Scapular Squeeze & Shoulder Rolls',
    description:
      'Sit or stand tall and roll your shoulders slowly up, back, and down 8 times, gently squeezing your shoulder blades together to open your chest.',
    durationSeconds: 35,
    recommendedFor: ['code', 'study', 'writing', 'other'],
  },
  {
    id: 'overhead-reach',
    type: 'arms',
    category: 'arms',
    title: 'Interlaced Overhead Reach',
    description:
      'Interlace your fingers, turn your palms toward the ceiling, and reach tall with straight arms for 20s while taking 2–3 slow, deep breaths.',
    durationSeconds: 30,
    recommendedFor: ['code', 'study', 'writing', 'other'],
  },
  {
    id: 'neck-stretch',
    type: 'arms',
    category: 'arms',
    title: 'Neck & Shoulder Release',
    description:
      'Drop your shoulders away from your ears and gently tilt your head toward each shoulder for 15 seconds per side—never force or stretch into pain.',
    durationSeconds: 40,
    recommendedFor: ['code', 'writing', 'study'],
  },

  // Stand Up & Full-Body Circulation
  {
    id: 'stand-and-relax',
    type: 'stand',
    category: 'stand',
    title: 'Stand Up & Full-Body Reset',
    description:
      'Stand up completely out of your chair, step back from the desk, let your arms hang heavy, and take 3 slow belly breaths while softening your posture.',
    durationSeconds: 45,
    recommendedFor: ['code', 'study', 'writing', 'other'],
  },
  {
    id: 'calf-pumps',
    type: 'stand',
    category: 'stand',
    title: 'Standing Calf Pumps & Walk',
    description:
      'Stand up, rise slowly onto your toes and rock gently back onto your heels 12 times to boost leg circulation, then take a short stroll across the room.',
    durationSeconds: 45,
    recommendedFor: ['study', 'other', 'code'],
  },
  {
    id: 'hydrate',
    type: 'hydration',
    category: 'stand',
    title: 'Stand Up & Hydrate',
    description:
      'Step away from your desk, walk to get a full glass of water, and drink it slowly away from your phone and screens.',
    durationSeconds: 45,
    recommendedFor: ['study', 'other', 'code', 'writing'],
  },

  // Eyes, Breath & Nervous System Relaxation
  {
    id: 'breathing-60s',
    type: 'breathing',
    category: 'mind',
    title: 'Guided Breathing (60s)',
    description:
      'Inhale for 4s, hold gently for 4s, and exhale softly for 6s to calm your nervous system.',
    durationSeconds: 60,
    recommendedFor: ['other', 'code', 'study', 'writing'],
  },
  {
    id: 'eye-20-20-20',
    type: 'eye_rest',
    category: 'mind',
    title: '20-20-20 Eye Rule',
    description:
      'Look away from the screen at an object at least 20 feet (6m) away for 20 seconds to relax your eye muscles.',
    durationSeconds: 20,
    recommendedFor: ['code', 'writing', 'study'],
  },
  {
    id: 'jaw-face-relax',
    type: 'relax',
    category: 'mind',
    title: 'Jaw, Brow & Face Softening',
    description:
      'Unclench your jaw, let your tongue rest softly off the roof of your mouth, relax your forehead, and blink slowly 10 times.',
    durationSeconds: 30,
    recommendedFor: ['other', 'code', 'study', 'writing'],
  },
];

/**
 * Returns missions filtered by category (optional) and prioritized for the session context.
 */
export function getMissionsForContext(
  context: ContextTag,
  category: BreakMissionCategory = 'all',
): BreakMission[] {
  const pool =
    category === 'all'
      ? BREAK_MISSIONS
      : BREAK_MISSIONS.filter((m) => m.category === category);

  const prioritized = pool.filter((m) => m.recommendedFor.includes(context));
  const rest = pool.filter((m) => !m.recommendedFor.includes(context));
  return [...prioritized, ...rest];
}
