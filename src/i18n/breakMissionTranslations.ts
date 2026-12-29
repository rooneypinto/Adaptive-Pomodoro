import type { BreakMissionCategory } from '../domain/types';
import type { Locale } from './translations';

export interface MissionCopy {
  title: string;
  desc: string;
}

export interface BreakMissionLocalePack {
  categories: Record<BreakMissionCategory, string>;
  startTimerBtn: (seconds: number) => string;
  timerRunningLabel: (seconds: number) => string;
  ergonomicTip: string;
  missions: Record<string, MissionCopy>;
}

export const BREAK_MISSION_TRANSLATIONS: Record<Locale, BreakMissionLocalePack> = {
  en: {
    categories: {
      all: 'All',
      hands: 'Hands & Wrists',
      arms: 'Arms & Neck',
      stand: 'Stand & Move',
      mind: 'Eyes & Calm',
    },
    startTimerBtn: (s) => `Start ${s}s guide`,
    timerRunningLabel: (s) => `${s}s remaining — breathe gently...`,
    ergonomicTip: 'Stretch gently to mild relief — never into pain.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Wrist & Forearm Release',
        desc: 'Extend one arm straight with palm up and gently pull fingers back for 15s, then flip palm down and press the back of your hand. Switch sides.',
      },
      'prayer-tendon-glide': {
        title: 'Prayer Palm Press & Wrist Stretch',
        desc: 'Bring palms together in front of your chest with forearms horizontal. Slowly lower your hands toward your waist until you feel a mild wrist stretch. Hold 10s, repeat 3×.',
      },
      'finger-thumb-glides': {
        title: 'Finger Spread & Hand Shakeout',
        desc: 'Spread all ten fingers wide for 5s, curl into a loose hook fist, circle your wrists slowly in both directions, and gently shake your hands loose.',
      },
      'shoulder-rolls': {
        title: 'Scapular Squeeze & Shoulder Rolls',
        desc: 'Sit or stand tall and roll your shoulders slowly up, back, and down 8 times, gently squeezing your shoulder blades together to open your chest.',
      },
      'overhead-reach': {
        title: 'Interlaced Overhead Reach',
        desc: 'Interlace your fingers, flip palms toward the ceiling, and reach tall with straight arms for 20s while taking 2–3 slow, deep breaths.',
      },
      'neck-stretch': {
        title: 'Neck & Shoulder Release',
        desc: 'Drop your shoulders away from your ears and gently tilt your head toward each shoulder for 15 seconds per side.',
      },
      'stand-and-relax': {
        title: 'Stand Up & Full-Body Reset',
        desc: 'Stand completely out of your chair, step away from the desk, let your arms hang loose, and take 3 slow belly breaths while softening your posture.',
      },
      'calf-pumps': {
        title: 'Standing Calf Pumps & Short Walk',
        desc: 'Stand up, rise slowly onto your toes and rock gently back onto your heels 12 times to boost leg circulation, then take a short stroll.',
      },
      hydrate: {
        title: 'Stand Up & Hydrate',
        desc: 'Step away from your desk, walk to get a full glass of water, and drink it slowly away from your phone and screens.',
      },
      'breathing-60s': {
        title: 'Guided Breathing (60s)',
        desc: 'Inhale for 4s, hold gently for 4s, and exhale softly for 6s to calm your nervous system.',
      },
      'eye-20-20-20': {
        title: '20-20-20 Eye Rule',
        desc: 'Look away from the screen at an object at least 20 feet (6m) away for 20 seconds to relax your eye muscles.',
      },
      'jaw-face-relax': {
        title: 'Jaw, Brow & Face Softening',
        desc: 'Unclench your jaw, let your tongue rest softly off the roof of your mouth, relax your forehead, and blink slowly 10 times.',
      },
    },
  },

  pt: {
    categories: {
      all: 'Todas',
      hands: 'Mãos e Punhos',
      arms: 'Braços e Ombros',
      stand: 'Levantar',
      mind: 'Olhos e Calma',
    },
    startTimerBtn: (s) => `Iniciar guia de ${s}s`,
    timerRunningLabel: (s) => `${s}s restantes — respire suave...`,
    ergonomicTip: 'Alongue com suavidade — nunca até sentir dor.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Alongamento de Punhos e Antebraços',
        desc: 'Estenda um braço à frente com a palma para cima e puxe suavemente os dedos por 15s; depois vire a palma para baixo e pressione o dorso da mão. Troque de lado.',
      },
      'prayer-tendon-glide': {
        title: 'Prece de Palmas para Punhos',
        desc: 'Junte as palmas à frente do peito com antebraços paralelos ao chão. Desça as mãos devagar em direção à cintura até sentir um leve alongamento. Segure 10s, repita 3×.',
      },
      'finger-thumb-glides': {
        title: 'Abertura de Dedos e Soltura das Mãos',
        desc: 'Abra bem os dez dedos por 5s, feche suavemente em garra, gire os punhos nos dois sentidos e sacuda as mãos para liberar a tensão da digitação.',
      },
      'shoulder-rolls': {
        title: 'Rotação de Ombros e Escápulas',
        desc: 'Com a coluna ereta, gire os ombros devagar para cima, para trás e para baixo 8 vezes, aproximando suavemente as escápulas para abrir o peito.',
      },
      'overhead-reach': {
        title: 'Extensão de Braços Acima da Cabeça',
        desc: 'Entrelace os dedos, vire as palmas para o teto e espreguice os braços para o alto por 20s fazendo 2 a 3 respirações profundas.',
      },
      'neck-stretch': {
        title: 'Soltura Cervical e Ombros',
        desc: 'Solte os ombros longe das orelhas e incline a cabeça suavemente para cada lado por 15 segundos.',
      },
      'stand-and-relax': {
        title: 'Levante-se e Relaxe o Corpo',
        desc: 'Levante-se da cadeira, dê alguns passos para longe da mesa, deixe os braços soltos e faça 3 respirações abdominais lentas.',
      },
      'calf-pumps': {
        title: 'Elevação de Panturrilhas e Caminhada',
        desc: 'Em pé, suba suavemente na ponta dos pés e retorne aos calcanhares 12 vezes para ativar a circulação das pernas e caminhe um pouco.',
      },
      hydrate: {
        title: 'Levante-se e Beba Água',
        desc: 'Afaste-se da mesa, caminhe até pegar um copo cheio de água e beba devagar, longe do celular e das telas.',
      },
      'breathing-60s': {
        title: 'Respiração Guiada (60s)',
        desc: 'Inspire por 4s, segure suavemente por 4s e expire por 6s para desacelerar o sistema nervoso.',
      },
      'eye-20-20-20': {
        title: 'Regra 20-20-20 para a Visão',
        desc: 'Tire os olhos da tela e fixe o olhar em um ponto a pelo menos 6 metros de distância por 20 segundos.',
      },
      'jaw-face-relax': {
        title: 'Relaxamento de Mandíbula e Rosto',
        desc: 'Destrave a mandíbula, descanse a língua longe do céu da boca, suavize a testa e pisque devagar 10 vezes.',
      },
    },
  },

  fr: {
    categories: {
      all: 'Toutes',
      hands: 'Mains & Poignets',
      arms: 'Bras & Épaules',
      stand: 'Se lever',
      mind: 'Yeux & Calme',
    },
    startTimerBtn: (s) => `Lancer le guide (${s}s)`,
    timerRunningLabel: (s) => `${s}s restantes — respirez doucement...`,
    ergonomicTip: 'Étirez-vous en douceur — jamais jusqu’à la douleur.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Étirement Poignets & Avant-bras',
        desc: 'Tendez un bras paume vers le haut et tirez doucement les doigts 15s, puis paume vers le bas en pressant le dos de la main. Changez de côté.',
      },
      'prayer-tendon-glide': {
        title: 'Pression des Paumes (Prière)',
        desc: 'Joignez les paumes devant la poitrine, avant-bras horizontaux. Descendez lentement vers la taille jusqu’à sentir un doux étirement. Tenez 10s, 3×.',
      },
      'finger-thumb-glides': {
        title: 'Ouverture des Doigts & Relâchement',
        desc: 'Écartez grand les dix doigts 5s, refermez doucement, faites tourner vos poignets puis secouez délicatement vos mains.',
      },
      'shoulder-rolls': {
        title: 'Cercles d’Épaules & Omoplates',
        desc: 'Dos droit, roulez lentement les épaules vers le haut, l’arrière et le bas 8 fois en resserrant doucement les omoplates.',
      },
      'overhead-reach': {
        title: 'Étirement des Bras vers le Ciel',
        desc: 'Entrelacez vos doigts, tournez les paumes vers le plafond et étirez-vous 20s en prenant 2 à 3 grandes respirations.',
      },
      'neck-stretch': {
        title: 'Détente Nuque & Épaules',
        desc: 'Relâchez les épaules loin des oreilles et inclinez doucement la tête de chaque côté pendant 15 secondes.',
      },
      'stand-and-relax': {
        title: 'Levez-vous et Relâchez tout le Corps',
        desc: 'Quittez votre chaise, éloignez-vous du bureau, laissez pendre vos bras et prenez 3 respirations ventrales lentes.',
      },
      'calf-pumps': {
        title: 'Montées sur Pointes & Quelques Pas',
        desc: 'Debout, montez lentement sur la pointe des pieds puis redescendez 12 fois pour relancer la circulation, puis marchez un peu.',
      },
      hydrate: {
        title: 'Levez-vous et Buvez de l’Eau',
        desc: 'Éloignez-vous du bureau, allez chercher un grand verre d’eau et buvez-le calmement loin des écrans.',
      },
      'breathing-60s': {
        title: 'Respiration Guidée (60s)',
        desc: 'Inspirez 4s, retenez 4s et expirez doucement 6s pour apaiser votre système nerveux.',
      },
      'eye-20-20-20': {
        title: 'Règle 20-20-20 pour les Yeux',
        desc: 'Quittez l’écran des yeux et fixez un point à au moins 6 mètres pendant 20 secondes.',
      },
      'jaw-face-relax': {
        title: 'Détente Mâchoire & Visage',
        desc: 'Desserrez la mâchoire, relâchez la langue, lissez le front et clignez lentement des yeux 10 fois.',
      },
    },
  },

  es: {
    categories: {
      all: 'Todas',
      hands: 'Manos y Muñecas',
      arms: 'Brazos y Cuello',
      stand: 'Levantarse',
      mind: 'Ojos y Calma',
    },
    startTimerBtn: (s) => `Iniciar guía de ${s}s`,
    timerRunningLabel: (s) => `${s}s restantes — respira suave...`,
    ergonomicTip: 'Estira con suavidad — nunca hasta sentir dolor.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Estiramiento de Muñecas y Antebrazos',
        desc: 'Extiende un brazo con la palma hacia arriba y tira suavemente de los dedos 15s; luego gira la palma hacia abajo y presiona el dorso. Cambia de lado.',
      },
      'prayer-tendon-glide': {
        title: 'Presión de Palmas para Muñecas',
        desc: 'Junta las palmas frente al pecho con los antebrazos horizontales. Baja lentamente hacia la cintura hasta sentir un suave estiramiento. Mantén 10s, 3×.',
      },
      'finger-thumb-glides': {
        title: 'Apertura de Dedos y Soltura de Manos',
        desc: 'Abre bien los diez dedos 5s, ciérralos suavemente, gira las muñecas en ambos sentidos y sacude las manos para soltar la tensión.',
      },
      'shoulder-rolls': {
        title: 'Círculos de Hombros y Escápulas',
        desc: 'Con la espalda recta, rota los hombros hacia arriba, atrás y abajo 8 veces juntando suavemente los omóplatos.',
      },
      'overhead-reach': {
        title: 'Estiramiento de Brazos al Techo',
        desc: 'Entrelaza los dedos, gira las palmas hacia el techo y estira los brazos hacia arriba 20s con 2–3 respiraciones profundas.',
      },
      'neck-stretch': {
        title: 'Alivio de Cuello y Hombros',
        desc: 'Baja los hombros lejos de las orejas e inclina la cabeza suavemente hacia cada lado durante 15 segundos.',
      },
      'stand-and-relax': {
        title: 'Levántate y Relaja el Cuerpo',
        desc: 'Ponte de pie, aléjate del escritorio, deja colgar los brazos sueltos y haz 3 respiraciones abdominales lentas.',
      },
      'calf-pumps': {
        title: 'Elevaciones de Talones y Paseo',
        desc: 'De pie, sube despacio sobre las puntas de los pies y baja 12 veces para activar la circulación, y da unos pasos por la habitación.',
      },
      hydrate: {
        title: 'Levántate y Bebe Agua',
        desc: 'Aléjate del escritorio, camina por un vaso lleno de agua y bébelo despacio lejos del teléfono.',
      },
      'breathing-60s': {
        title: 'Respiración Guiada (60s)',
        desc: 'Inhala 4s, mantén 4s y exhala suavemente 6s para calmar el sistema nervioso.',
      },
      'eye-20-20-20': {
        title: 'Regla 20-20-20 para la Vista',
        desc: 'Aparta la vista de la pantalla y mira un punto a al menos 6 metros durante 20 segundos.',
      },
      'jaw-face-relax': {
        title: 'Relajación de Mandíbula y Rostro',
        desc: 'Suelta la mandíbula, descansa la lengua, relaja la frente y parpadea despacio 10 veces.',
      },
    },
  },

  de: {
    categories: {
      all: 'Alle',
      hands: 'Hände & Handgelenke',
      arms: 'Arme & Nacken',
      stand: 'Aufstehen',
      mind: 'Augen & Ruhe',
    },
    startTimerBtn: (s) => `${s}s Guide starten`,
    timerRunningLabel: (s) => `${s}s verbleibend — ruhig atmen...`,
    ergonomicTip: 'Sanft dehnen — niemals bis zum Schmerz.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Handgelenk- & Unterarmdehnung',
        desc: 'Einen Arm mit Handfläche nach oben strecken und Finger 15s sanft zurückziehen, dann Handfläche nach unten und Handrücken sanft drücken. Seite wechseln.',
      },
      'prayer-tendon-glide': {
        title: 'Gebetshaltung für die Handgelenke',
        desc: 'Handflächen vor der Brust zusammendrücken, Unterarme waagerecht. Hände langsam Richtung Taille senken bis zur milden Dehnung. 10s halten, 3×.',
      },
      'finger-thumb-glides': {
        title: 'Finger spreizen & Hände ausschütteln',
        desc: 'Alle zehn Finger 5s weit spreizen, locker einrollen, Handgelenke langsam kreisen und die Hände entspannt ausschütteln.',
      },
      'shoulder-rolls': {
        title: 'Schulterkreisen & Schulterblätter',
        desc: 'Aufrecht sitzen oder stehen, Schultern 8× langsam hoch, zurück und tief kreisen und Schulterblätter sanft zusammenziehen.',
      },
      'overhead-reach': {
        title: 'Überkopf-Strecken',
        desc: 'Finger verschränken, Handflächen zur Decke drehen und Arme 20s lang nach oben strecken bei 2–3 tiefen Atemzügen.',
      },
      'neck-stretch': {
        title: 'Nacken & Schultern lösen',
        desc: 'Schultern entspannt sinken lassen und den Kopf sanft je 15 Sekunden zu jeder Seite neigen.',
      },
      'stand-and-relax': {
        title: 'Aufstehen & Ganzkörper-Reset',
        desc: 'Ganz vom Stuhl aufstehen, vom Schreibtisch wegtreten, Arme locker hängen lassen und 3 tiefe Bauchatemzüge nehmen.',
      },
      'calf-pumps': {
        title: 'Wadenpumpe & kurzer Spaziergang',
        desc: 'Im Stehen 12× langsam auf die Zehenspitzen heben und abrollen, um die Durchblutung anzuregen, und ein paar Schritte gehen.',
      },
      hydrate: {
        title: 'Aufstehen & Wasser trinken',
        desc: 'Vom Schreibtisch aufstehen, ein Glas Wasser holen und es ruhig fernab vom Bildschirm trinken.',
      },
      'breathing-60s': {
        title: 'Geführtes Atmen (60s)',
        desc: '4s einatmen, 4s sanft halten und 6s ruhig ausatmen, um das Nervensystem zu beruhigen.',
      },
      'eye-20-20-20': {
        title: '20-20-20 Augenregel',
        desc: 'Blicke vom Bildschirm weg auf einen Punkt in mindestens 6 Metern Entfernung für 20 Sekunden.',
      },
      'jaw-face-relax': {
        title: 'Kiefer & Gesicht entspannen',
        desc: 'Kiefer lösen, Zunge locker vom Gaumen nehmen, Stirn glätten und 10× langsam blinzeln.',
      },
    },
  },

  lb: {
    categories: {
      all: 'All',
      hands: 'Hänn & Handgelenker',
      arms: 'Äerm & Genéck',
      stand: 'Opstoen',
      mind: 'Aen & Rou',
    },
    startTimerBtn: (s) => `${s}s Guide starten`,
    timerRunningLabel: (s) => `${s}s iwwreg — roueg ootmen...`,
    ergonomicTip: 'Sanft strecken — ni bis et wéi deet.',
    missions: {
      'wrist-flexor-extensor': {
        title: 'Handgelenker & Ënneraarm strecken',
        desc: 'En Aarm mat der Handfläch no uewen ausstrecken an d’Fangere 15s sanft zréckzéien, duerno d’Handfläch no ënnen an de Réck vun der Hand drécken. Säit wiesselen.',
      },
      'prayer-tendon-glide': {
        title: 'Handflächen drécken (Handgelenk-Stretch)',
        desc: 'D’Handflächen virun der Broscht zesummendrécken, Ënneräerm horizontal. D’Hänn lues Richtung Taille erofsetzen. 10s halen, 3×.',
      },
      'finger-thumb-glides': {
        title: 'Fangeren opmaachen & Hänn ausschëddelen',
        desc: 'All zéng Fangeren 5s wäit opmaachen, locker zoumaachen, d’Handgelenker lues dréinen an d’Hänn entspaant ausschëddelen.',
      },
      'shoulder-rolls': {
        title: 'Schëllerkreesen & Schëllerblieder',
        desc: 'Riicht sëtzen oder stoen an d’Schëlleren 8× lues no uewen, hannen an ënne kreesen fir d’Broscht opzemaachen.',
      },
      'overhead-reach': {
        title: 'Äerm iwwer de Kapp strecken',
        desc: 'D’Fangere verschränken, d’Handflächen no uewen dréinen an 20s laang déif ootmend no uewen strecken.',
      },
      'neck-stretch': {
        title: 'Genéck & Schëllere lassloossen',
        desc: 'D’Schëlleren entspaant falen loossen an de Kapp sanft 15 Sekonnen op all Säit leen.',
      },
      'stand-and-relax': {
        title: 'Opstoen & Ganzkierper-Reset',
        desc: 'Ganz vum Stull opstoen, vum Schreifdësch ewechgoen, d’Äerm locker hänke loossen an 3 déif Bauchoomzich huelen.',
      },
      'calf-pumps': {
        title: 'Wueden-Übung & kuerze Spadséiergang',
        desc: 'Am Stoen 12× lues op d’Zéiwen héichgoen an erofsetzen fir d’Bluttzirkulatioun ze aktivéieren, an e puer Schrëtt goen.',
      },
      hydrate: {
        title: 'Opstoen & Waasser drénken',
        desc: 'Vum Schreifdësch opstoen, e Glas Waasser huelen an et roueg ewech vum Ecran drénken.',
      },
      'breathing-60s': {
        title: 'Geféiert Ootmung (60s)',
        desc: '4s anootmen, 4s sanft halen a 6s roueg ausootmen fir däin Nervesystem ze berouegen.',
      },
      'eye-20-20-20': {
        title: '20-20-20 Aereegel',
        desc: 'Kuck vum Ecran ewech op e Punkt op mindestens 6 Meter Distanz fir 20 Sekonnen.',
      },
      'jaw-face-relax': {
        title: 'Kifer & Gesiicht entspanen',
        desc: 'De Kifer lassloossen, d’Zong locker leien loossen, d’Stier entspanen an 10× lues blénken.',
      },
    },
  },

  zh: {
    categories: {
      all: '全部',
      hands: '手部与手腕',
      arms: '肩颈与手臂',
      stand: '起身活动',
      mind: '护眼与静心',
    },
    startTimerBtn: (s) => `开始 ${s} 秒引导`,
    timerRunningLabel: (s) => `剩余 ${s} 秒 — 保持轻柔呼吸...`,
    ergonomicTip: '轻柔拉伸至微感舒缓即可，切勿勉强拉痛。',
    missions: {
      'wrist-flexor-extensor': {
        title: '手腕与前臂放松',
        desc: '向前伸直一只手臂，掌心向上，轻拉手指保持 15 秒；再翻掌向下轻压手背，然后换另一侧。',
      },
      'prayer-tendon-glide': {
        title: '合掌手腕拉伸',
        desc: '双手在胸前合十，前臂保持水平，缓慢将双手向腰部下移直到手腕微感拉伸，保持 10 秒，重复 3 次。',
      },
      'finger-thumb-glides': {
        title: '手指舒展与甩手放松',
        desc: '十指用力张开 5 秒，轻轻收拢成虚拳，双向缓慢转动手腕，最后轻甩双手释放打字疲劳。',
      },
      'shoulder-rolls': {
        title: '肩胛收紧与绕肩',
        desc: '坐直或站直，双肩缓慢向上、向后、向下画圈 8 次，轻轻夹紧肩胛骨打开胸腔。',
      },
      'overhead-reach': {
        title: '双手举顶伸展',
        desc: '十指交叉，掌心翻转朝向天花板，双臂伸直向上充分延展 20 秒，同时做 2–3 次缓慢深呼吸。',
      },
      'neck-stretch': {
        title: '肩颈舒缓',
        desc: '双肩自然下沉远离耳朵，头部向左右两侧各轻柔倾斜 15 秒。',
      },
      'stand-and-relax': {
        title: '起身全身重置',
        desc: '完全离开座椅，走出书桌几步，双臂自然垂落，做 3 次缓慢的腹式呼吸放松全身姿态。',
      },
      'calf-pumps': {
        title: '站立提踵与短距离走动',
        desc: '起身站立，缓慢踮起脚尖再轻落回脚跟，重复 12 次促进下肢循环，随后走动片刻。',
      },
      hydrate: {
        title: '起身喝水',
        desc: '离开书桌去接一整杯水，远离手机与屏幕，慢慢喝完。',
      },
      'breathing-60s': {
        title: '引导式呼吸（60 秒）',
        desc: '吸气 4 秒、轻屏 4 秒、缓呼 6 秒，让神经系统从紧绷中平复下来。',
      },
      'eye-20-20-20': {
        title: '20-20-20 护眼法则',
        desc: '将视线从屏幕移开，远眺至少 6 米外的物体 20 秒，缓解视疲劳。',
      },
      'jaw-face-relax': {
        title: '下颌与面部放松',
        desc: '松开紧咬的牙关，让舌尖自然离开上颚，舒展眉心，缓慢眨眼 10 次。',
      },
    },
  },
};
