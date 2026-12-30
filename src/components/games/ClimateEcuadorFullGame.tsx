import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Flame,
  Mountain,
  Play,
  Recycle,
  ShieldCheck,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  buildSubtopicFragmentIndices,
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
} from '../../data/relicsData';
import { RecyclingBeltGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { RelicArtwork } from '../RelicArtwork';
import { GameArtifactIcon } from './GameArtifactIcon';
import { RelicFragmentCelebration } from './RelicFragmentCelebration';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface ClimateEcuadorFullGameProps {
  game: RecyclingBeltGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
  relicFragments?: number[];
  onUnlockFragment?: (storyId: string, sceneIndex: number, earnedCount?: number) => void;
  lockedSceneIndex?: number;
  onAdvanceNextScene?: () => void;
  onViewUnitMural?: () => void;
}

type MissionId = 0 | 1 | 2 | 3 | 4;

const MISSION_META: {
  id: MissionId;
  short: string;
  title: string;
  description: string;
  image: string;
  maxPts: number;
}[] = [
  {
    id: 0,
    short: '1. Glaciares',
    title: 'Glaciares en retroceso y subida de +0,8 °C',
    description:
      'Mueve la barra del tiempo del volcán Cotopaxi (1960–2016) para observar cómo se reduce su glaciar y registrar las tres mediciones reales de tu libro.',
    image: '/src/assets/images/u6_cli1_glaciares_1797498469952.jpg',
    maxPts: 5,
  },
  {
    id: 1,
    short: '2. Incendios',
    title: 'El largo verano de 2011 e incendios forestales',
    description:
      'Explora la ladera seca y apaga los 5 focos de riesgo de incendio que amenazan los bosques cercanos a Quito en veranos prolongados.',
    image: '/src/assets/images/u6_cli2_incendios_1797498471149.jpg',
    maxPts: 5,
  },
  {
    id: 2,
    short: '3. Lluvias',
    title: 'Lluvias desfasadas y desafíos para sembrar',
    description:
      'Asigna cada acción agrícola inteligente a los 5 problemas climáticos donde mejor protege las cosechas de maíz y los suelos.',
    image: '/src/assets/images/u6_cli3_lluvias_1797498472610.jpg',
    maxPts: 5,
  },
  {
    id: 3,
    short: '4. Salud',
    title: 'Riesgos en la salud: dengue, malaria y Chagas',
    description:
      'Inspecciona el patio y elimina los 5 focos de riesgo sanitario (agua estancada y grietas) sin tocar los objetos de protección.',
    image: '/src/assets/images/u6_cli4_salud_1797498564931.jpg',
    maxPts: 5,
  },
  {
    id: 4,
    short: '5. Reciclaje',
    title: 'Reciclaje escolar y adiós a las fundas plásticas',
    description:
      'Clasifica 5 residuos clave en el tacho Azul, Verde o Amarillo y súmate al reto de usar bolsas de tela reutilizables.',
    image: '/src/assets/images/u6_cli5_reciclaje_1797498564483.jpg',
    maxPts: 5,
  },
];

const TOTAL_MAX_SCORE = MISSION_META.reduce((sum, m) => sum + m.maxPts, 0); // 25 pts (5×5)

const FIRE_SPOTS = [
  {
    id: 'fogata',
    x: 24,
    y: 56,
    label: 'Fogata sin apagar',
    action: 'Cubrir con tierra y agua hasta enfriar por completo.',
  },
  {
    id: 'vidrio',
    x: 52,
    y: 68,
    label: 'Botella de vidrio bajo el sol',
    action: 'Retirar el vidrio: puede hacer efecto lupa sobre la hierba seca.',
  },
  {
    id: 'pastizal',
    x: 75,
    y: 48,
    label: 'Quema de pastizal seco',
    action: 'Evitar quemar basura o monte; en 2011 Quito ardió de mayo a noviembre.',
  },
  {
    id: 'cortafuego',
    x: 42,
    y: 35,
    label: 'Ladera sin cortafuegos',
    action: 'Proteger franjas limpias y alertar rápido al ECU-911 ante el humo.',
  },
  {
    id: 'brasa',
    x: 64,
    y: 62,
    label: 'Brasa cerca del pajonal seco',
    action: 'Nunca dejar colillas ni brasas encendidas en el monte seco.',
  },
];

const RAIN_CHALLENGES = [
  {
    id: 'aguaceros',
    challenge: 'Aguaceros bruscos en pocos días',
    sub: 'Llueve fuerte pero el agua se pierde rápido',
    correctActionId: 'cosecha',
  },
  {
    id: 'calendario',
    challenge: 'Meses de siembra desfasados',
    sub: 'Las lluvias ya no llegan en la fecha tradicional',
    correctActionId: 'diversificar',
  },
  {
    id: 'noches',
    challenge: 'Noches más cálidas en Costa y Oriente',
    sub: 'Mayor evaporación y suelos secos',
    correctActionId: 'cobertura',
  },
  {
    id: 'erosion',
    challenge: 'Deslaves en laderas sin protección',
    sub: 'La lluvia fuerte arrastra la tierra fértil',
    correctActionId: 'zanjas',
  },
  {
    id: 'plagas',
    challenge: 'Más plagas por aumento del calor',
    sub: 'Atacan hojas y mazorcas tiernas',
    correctActionId: 'control',
  },
];

const RAIN_ACTIONS = [
  {
    id: 'cosecha',
    label: 'Guardar agua de lluvia en reservorios',
    fact: 'Cosechar agua durante los aguaceros ayuda a regar en tiempos secos.',
  },
  {
    id: 'diversificar',
    label: 'Diversificar cultivos de ciclo variado',
    fact: 'Mezclar especies resistentes reduce el riesgo si una lluvia llega tarde.',
  },
  {
    id: 'cobertura',
    label: 'Proteger el suelo con abono y sombra',
    fact: 'La cobertura vegetal retiene humedad y cuida los nutrientes del maíz.',
  },
  {
    id: 'zanjas',
    label: 'Hacer zanjas y terrazas de infiltración',
    fact: 'Las terrazas frenan la erosión y permiten que el agua se absorba despacio.',
  },
  {
    id: 'control',
    label: 'Monitoreo y control natural de plagas',
    fact: 'Cuidar insectos benéficos protege los cultivos sin contaminar el río.',
  },
];

const HEALTH_ITEMS: {
  id: string;
  label: string;
  desc: string;
  isRisk: boolean;
  fact: string;
}[] = [
  {
    id: 'llanta',
    label: 'Llanta vieja con agua',
    desc: 'Almacenó lluvia en el patio',
    isRisk: true,
    fact: '¡Criadero eliminado! Ahí nacen mosquitos transmisores del dengue.',
  },
  {
    id: 'maceta',
    label: 'Plato de maceta lleno',
    desc: 'Agua quieta por varios días',
    isRisk: true,
    fact: '¡Limpio! Vaciar o poner arena evita larvas de zancudos.',
  },
  {
    id: 'mosquitero',
    label: 'Mosquitero en la cama',
    desc: 'Protección limpia para dormir',
    isRisk: false,
    fact: 'El mosquitero protege contra malaria y dengue: ¡déjalo en su lugar!',
  },
  {
    id: 'balde',
    label: 'Balde sin tapa en el patio',
    desc: 'Expuesto a insectos y calor',
    isRisk: true,
    fact: '¡Tapado! El agua limpia debe permanecer siempre bien cubierta.',
  },
  {
    id: 'botella_potable',
    label: 'Agua potable tapada',
    desc: 'Segura para beber en casa',
    isRisk: false,
    fact: 'El agua segura y tapada previene infecciones diarreicas: ¡excelente!',
  },
  {
    id: 'canaleta',
    label: 'Canaleta obstruida',
    desc: 'Hojas secas y charco en el techo',
    isRisk: true,
    fact: '¡Destapada! Evitar agua estancada también cuida la salud barrial.',
  },
  {
    id: 'chagas',
    label: 'Grietas sin sellar en pared',
    desc: 'Escondite de chinches (Chagas)',
    isRisk: true,
    fact: '¡Sellada! Reparar grietas evita chinches transmisores del mal de Chagas.',
  },
];

const BINS: { id: 'azul' | 'verde' | 'amarillo'; label: string; sub: string; cls: string }[] = [
  {
    id: 'azul',
    label: 'Tacho Azul',
    sub: 'Papel y cartón',
    cls: 'bg-sky-700 hover:bg-sky-800 border-sky-950 text-white',
  },
  {
    id: 'verde',
    label: 'Tacho Verde',
    sub: 'Vidrio y envases',
    cls: 'bg-emerald-700 hover:bg-emerald-800 border-emerald-950 text-white',
  },
  {
    id: 'amarillo',
    label: 'Tacho Amarillo',
    sub: 'Orgánico y compost',
    cls: 'bg-amber-600 hover:bg-amber-700 border-amber-900 text-white',
  },
];

function renderHealthIcon(id: string) {
  switch (id) {
    case 'llanta':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#292524" stroke="#1C1917" strokeWidth="3" />
          <circle cx="32" cy="32" r="11" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
          <path d="M25 32c2-2 5-2 7 0s5 2 7 0" stroke="#E0F2FE" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'maceta':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path d="M18 22h28l-4 24H22l-4-24Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="2" />
          <ellipse cx="32" cy="49" rx="20" ry="6" fill="#0EA5E9" stroke="#075985" strokeWidth="2" />
          <path d="M32 22c0-8-8-10-10-10 2 6 6 10 10 10Zm0 0c0-8 8-10 10-10-2 6-6 10-10 10Z" fill="#15803D" />
        </svg>
      );
    case 'balde':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path d="M16 20h32l-4 32H20L16 20Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" />
          <ellipse cx="32" cy="20" rx="16" ry="5" fill="#7DD3FC" stroke="#0C4A6E" strokeWidth="2" />
          <path d="M16 20c0-10 32-10 32 0" fill="none" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );
    case 'canaleta':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <rect x="8" y="26" width="48" height="14" rx="4" fill="#78716C" stroke="#44403C" strokeWidth="2" />
          <rect x="12" y="29" width="40" height="6" rx="2" fill="#38BDF8" />
          <path d="M18 28l8-6 4 7-12-1Zm22 1 6-8 4 8h-10Z" fill="#A16207" />
        </svg>
      );
    case 'mosquitero':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path d="M32 10L12 46h40L32 10Z" fill="#F0FDF4" stroke="#15803D" strokeWidth="2.5" />
          <path d="M22 28h20M17 37h30M32 10v36" stroke="#86EFAC" strokeWidth="1.5" />
          <rect x="12" y="46" width="40" height="6" rx="2" fill="#166534" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <rect x="22" y="18" width="20" height="34" rx="5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="25" y="11" width="14" height="7" rx="2" fill="#0369A1" />
          <path d="M22 34h20" stroke="#0284C7" strokeWidth="2" />
        </svg>
      );
  }
}

export const ClimateEcuadorFullGame: React.FC<ClimateEcuadorFullGameProps> = ({
  game,
  onFinish,
  onClose,
  relicFragments = [],
  onUnlockFragment,
  lockedSceneIndex,
  onAdvanceNextScene,
  onViewUnitMural,
}) => {
  const climateRelic = getRelicByStoryId('u6-cambio-climatico-ec');
  const isLocked = typeof lockedSceneIndex === 'number';
  const clampedLocked = (isLocked
    ? Math.min(Math.max(0, lockedSceneIndex!), 4)
    : 0) as MissionId;
  const [phase, setPhase] = useState<GamePhase>(isLocked ? 'playing' : 'intro');
  const [mission, setMission] = useState<MissionId>(clampedLocked);
  const [missionStarted, setMissionStarted] = useState<Record<MissionId, boolean>>({
    0: !isLocked || clampedLocked === 0,
    1: isLocked && clampedLocked === 1,
    2: isLocked && clampedLocked === 2,
    3: isLocked && clampedLocked === 3,
    4: isLocked && clampedLocked === 4,
  });
  const [completed, setCompleted] = useState<Record<MissionId, boolean>>({
    0: getSubtopicFragmentCount(relicFragments, 0) >= FRAGMENTS_PER_SUBTOPIC,
    1: getSubtopicFragmentCount(relicFragments, 1) >= FRAGMENTS_PER_SUBTOPIC,
    2: getSubtopicFragmentCount(relicFragments, 2) >= FRAGMENTS_PER_SUBTOPIC,
    3: getSubtopicFragmentCount(relicFragments, 3) >= FRAGMENTS_PER_SUBTOPIC,
    4: getSubtopicFragmentCount(relicFragments, 4) >= FRAGMENTS_PER_SUBTOPIC,
  });
  const [rewardBanner, setRewardBanner] = useState<{
    label: string;
    added: number;
    count: number;
    allDone: boolean;
  } | null>(null);
  const [celebration, setCelebration] = useState<{
    missionId: MissionId;
    added: number;
    collectedSnapshot: number[];
    allSubtopicsDone: boolean;
  } | null>(null);
  const [scores, setScores] = useState<Record<MissionId, number>>({
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });

  // Mission 1: Glaciers slider (1960 -> 2016)
  const [year, setYear] = useState(1960);
  const [glacierLocked, setGlacierLocked] = useState<string[]>([]);
  const [glacierMsg, setGlacierMsg] = useState<string | null>(null);

  // Mission 2: Fires
  const [extinguished, setExtinguished] = useState<string[]>([]);
  const [fireMsg, setFireMsg] = useState<string | null>(null);

  // Mission 3: Rain farming
  const [selectedRainAction, setSelectedRainAction] = useState<string | null>(null);
  const [rainMatches, setRainMatches] = useState<Record<string, boolean>>({});
  const [rainMsg, setRainMsg] = useState<string | null>(null);

  // Mission 4: Health
  const [clearedRisks, setClearedRisks] = useState<string[]>([]);
  const [healthMsg, setHealthMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Mission 5: Recycling Belt (all 9 items)
  const [beltIdx, setBeltIdx] = useState(0);
  const [beltScore, setBeltScore] = useState(0);
  const [beltFlash, setBeltFlash] = useState<{ ok: boolean; msg: string } | null>(null);
  const [clothBagPledged, setClothBagPledged] = useState(false);

  const totalScore = scores[0] + scores[1] + scores[2] + scores[3] + scores[4];
  const completedCount = Object.values(completed).filter(Boolean).length;

  const collectedFragments = Array.from(
    new Set([
      ...relicFragments,
      ...([0, 1, 2, 3, 4] as MissionId[]).flatMap((m) =>
        completed[m] ? buildSubtopicFragmentIndices(m, Math.max(scores[m], 5)) : []
      ),
    ])
  ).sort((a, b) => a - b);

  const markMission = (id: MissionId, earned: number) => {
    const safeEarned = Math.min(FRAGMENTS_PER_SUBTOPIC, Math.max(1, earned));
    setScores((prev) => ({ ...prev, [id]: Math.max(prev[id], safeEarned) }));
    const nextDone = { ...completed, [id]: true };
    setCompleted(nextDone);
    onUnlockFragment?.('u6-cambio-climatico-ec', id, safeEarned);
    const merged = new Set([
      ...collectedFragments,
      ...buildSubtopicFragmentIndices(id, safeEarned),
    ]);
    const sortedSnapshot = Array.from(merged).sort((a, b) => a - b);
    const label = climateRelic?.fragmentLabels[id] ?? `Misión ${id + 1}`;
    const allFiveHaveFragments = ([0, 1, 2, 3, 4] as MissionId[]).every(
      (m) => getSubtopicFragmentCount(sortedSnapshot, m) > 0
    );
    setRewardBanner({
      label,
      added: safeEarned,
      count: Math.min(FRAGMENTS_PER_RELIC, sortedSnapshot.length),
      allDone: sortedSnapshot.length >= FRAGMENTS_PER_RELIC,
    });
    if (isLocked) {
      playVictory();
      setCelebration({
        missionId: id,
        added: safeEarned,
        collectedSnapshot: sortedSnapshot,
        allSubtopicsDone: allFiveHaveFragments || sortedSnapshot.length >= FRAGMENTS_PER_RELIC,
      });
      onFinish(safeEarned, FRAGMENTS_PER_SUBTOPIC);
    }
  };

  const finishExpedition = (finalScores?: Record<MissionId, number>) => {
    const s = finalScores ?? scores;
    const sum = s[0] + s[1] + s[2] + s[3] + s[4];
    playVictory();
    setPhase('summary');
    onFinish(sum, TOTAL_MAX_SCORE);
  };

  const resetAll = () => {
    setMission(clampedLocked);
    setMissionStarted({
      0: !isLocked || clampedLocked === 0,
      1: isLocked && clampedLocked === 1,
      2: isLocked && clampedLocked === 2,
      3: isLocked && clampedLocked === 3,
      4: isLocked && clampedLocked === 4,
    });
    setCompleted({ 0: false, 1: false, 2: false, 3: false, 4: false });
    setScores({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 });
    setYear(1960);
    setGlacierLocked([]);
    setGlacierMsg(null);
    setExtinguished([]);
    setFireMsg(null);
    setSelectedRainAction(null);
    setRainMatches({});
    setRainMsg(null);
    setClearedRisks([]);
    setHealthMsg(null);
    setBeltIdx(0);
    setBeltScore(0);
    setBeltFlash(null);
    setClothBagPledged(false);
    setPhase('playing');
  };

  const goNextPending = (justFinished: MissionId) => {
    const nextOrder: MissionId[] = [0, 1, 2, 3, 4];
    const next = nextOrder.find((m) => m !== justFinished && !completed[m]);
    if (next !== undefined) {
      playTap();
      setMission(next);
    } else {
      finishExpedition();
    }
  };

  /* Derived climate visuals for Mission 1 */
  const progressYear = (year - 1960) / (2016 - 1960); // 0..1
  const tempRise = Number((progressYear * 0.8).toFixed(1));
  const glacierLossPct = Math.round(progressYear * 28);
  const retreatMeters = Math.round(progressYear * 50);

  const checkGlacierCheckpoint = (key: 'temp' | 'loss' | 'retreat' | 'water' | 'paramo') => {
    playTap();
    if (glacierLocked.includes(key)) return;
    if (year < 2006) {
      playWrong();
      setGlacierMsg('Avanza la barra del tiempo al menos hasta el año 2006 para medir el retroceso.');
      return;
    }
    playCorrect();
    const next = [...glacierLocked, key];
    setGlacierLocked(next);
    const texts: Record<string, string> = {
      temp: '✓ Registrado: +0,8 °C de aumento promedio en Ecuador (1960–2006).',
      loss: '✓ Registrado: −28 % de masa glaciar perdida en diez años.',
      retreat: '✓ Registrado: el glaciar del Cotopaxi retrocede ~50 m por año.',
      water: '✓ Registrado: los glaciares alimentan el agua potable de ciudades andinas.',
      paramo: '✓ Registrado: cuidar el páramo ayuda a regular el agua durante sequías.',
    };
    setGlacierMsg(texts[key]);
    if (next.length === 5) {
      markMission(0, 5);
    }
  };

  const handleFireTap = (spotId: string, label: string, action: string) => {
    if (extinguished.includes(spotId)) return;
    playCorrect();
    const next = [...extinguished, spotId];
    setExtinguished(next);
    setFireMsg(`${label}: ${action}`);
    if (next.length === FIRE_SPOTS.length) {
      markMission(1, 5);
    }
  };

  const handleAssignRain = (challengeId: string, correctActionId: string) => {
    if (!selectedRainAction || rainMatches[challengeId]) return;
    if (selectedRainAction === correctActionId) {
      playCorrect();
      const action = RAIN_ACTIONS.find((a) => a.id === selectedRainAction);
      const next = { ...rainMatches, [challengeId]: true };
      setRainMatches(next);
      setSelectedRainAction(null);
      setRainMsg(`✓ ${action?.fact ?? '¡Excelente medida!'}`);
      if (Object.keys(next).length === RAIN_CHALLENGES.length) {
        markMission(2, 5);
      }
    } else {
      playWrong();
      setRainMsg('Esa acción sirve más para otro desafío de lluvia. Prueba otra combinación.');
    }
  };

  const handleHealthTap = (item: (typeof HEALTH_ITEMS)[number]) => {
    if (clearedRisks.includes(item.id)) return;
    if (item.isRisk) {
      playCorrect();
      const next = [...clearedRisks, item.id];
      setClearedRisks(next);
      setHealthMsg({ ok: true, text: item.fact });
      if (next.length === 5) {
        markMission(3, 5);
      }
    } else {
      playWrong();
      setHealthMsg({ ok: false, text: item.fact });
    }
  };

  const beltItems = game.items.slice(0, 5);
  const beltItem = beltItems[beltIdx];
  const beltNext = beltItems[beltIdx + 1];

  const dropIntoBin = (binId: 'azul' | 'verde' | 'amarillo') => {
    if (!beltItem || beltFlash) return;
    playTap();
    const ok = beltItem.binId === binId;
    const nextScore = ok ? beltScore + 1 : beltScore;
    if (ok) {
      playCorrect();
      setBeltScore(nextScore);
      setBeltFlash({ ok: true, msg: beltItem.fact });
    } else {
      playWrong();
      const real = BINS.find((b) => b.id === beltItem.binId)?.label ?? '';
      setBeltFlash({ ok: false, msg: `Va en el ${real}. ${beltItem.fact}` });
    }

    window.setTimeout(() => {
      setBeltFlash(null);
      if (beltIdx + 1 >= beltItems.length) {
        const nextScores = { ...scores, 4: nextScore };
        setScores(nextScores);
        markMission(4, nextScore);
        setBeltIdx(beltItems.length);
      } else {
        setBeltIdx((i) => i + 1);
      }
    }, 850);
  };

  return (
    <TopicGameShell
      game={{
        ...game,
        gameTitle: isLocked
          ? MISSION_META[mission].title
          : 'Misión climática del Ecuador (5 temas)',
        mechanicLabel: isLocked ? MISSION_META[mission].short : '5 retos interactivos',
        shortDescription: isLocked
          ? MISSION_META[mission].description
          : 'Recorre los 5 temas completos del capítulo: mide los glaciares (+0,8 °C), frena incendios de 2011, adapta las siembras, elimina criaderos de mosquitos y clasifica en los 3 tachos.',
        howToPlay: isLocked
          ? 'Completa esta misión para desbloquear el fragmento de reliquia de la escena actual.'
          : 'Completa cada una de las 5 misiones en el orden que prefieras. Cada pestaña tiene una actividad visual diferente basada en tu libro de 5.º EGB.',
        totalPoints: isLocked ? MISSION_META[mission].maxPts : TOTAL_MAX_SCORE,
      }}
      phase={phase}
      score={isLocked ? scores[mission] : totalScore}
      maxScore={isLocked ? MISSION_META[mission].maxPts : TOTAL_MAX_SCORE}
      progressLabel={
        isLocked
          ? `Escena ${mission + 1} de 5 · ${scores[mission]}/${MISSION_META[mission].maxPts} pts`
          : `${completedCount} de 5 temas completados`
      }
      progressPercent={
        isLocked
          ? (scores[mission] / Math.max(1, MISSION_META[mission].maxPts)) * 100
          : (completedCount / 5) * 100
      }
      onStart={resetAll}
      onRestart={resetAll}
      onClose={onClose}
    >
      {/* 5-Topic Interactive Selector Bar (hidden in single-scene locked mode) */}
      {!isLocked && (
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {MISSION_META.map((m) => {
          const active = mission === m.id;
          const done = completed[m.id];
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                playTap();
                setMission(m.id);
              }}
              className={`group rounded-xl border p-2 text-left transition-all cursor-pointer flex items-center gap-2 min-h-[58px] ${
                active
                  ? 'border-amber-700 bg-amber-50 ring-2 ring-amber-600/20'
                  : done
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-stone-200 bg-stone-50 hover:border-stone-400'
              }`}
            >
              <img
                src={m.image}
                alt={m.short}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-stone-200"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-stone-900 truncate flex items-center gap-1">
                  <span className="truncate">{m.short}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                </div>
                <div className="text-[10px] font-semibold text-stone-500 tabular-nums">
                  {scores[m.id]}/{m.maxPts} pts
                </div>
              </div>
            </button>
          );
        })}
      </div>
      )}

      {/* Mission Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
            Tema {mission + 1} de 5
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-stone-900">
            {MISSION_META[mission].title}
          </h3>
          {missionStarted[mission] && (
            <p className="text-xs text-stone-600 mt-0.5 max-w-2xl">
              {MISSION_META[mission].description}
            </p>
          )}
        </div>
        {!isLocked && completedCount === 5 && (
          <button
            type="button"
            onClick={() => finishExpedition()}
            className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Ver resultado final
          </button>
        )}
      </div>

      {rewardBanner && climateRelic && (
        <div
          className={`rounded-xl border px-3.5 py-3 flex flex-wrap items-center justify-between gap-3 ${
            rewardBanner.allDone
              ? 'bg-amber-50 border-amber-400 text-amber-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="flex items-center gap-3">
            <RelicArtwork relic={climateRelic} fragments={collectedFragments} size="sm" />
            <div>
              <div className="text-xs font-bold">
                {rewardBanner.allDone
                  ? `¡Reliquia unida (25/25)! "${climateRelic.relicName}" agregada a Mi progreso`
                  : `¡+${rewardBanner.added} fragmentos de "${rewardBanner.label}" (${rewardBanner.count}/25)!`}
              </div>
              <div className="text-[11px] opacity-85">
                {rewardBanner.allDone
                  ? 'Completaste los 25 retos de cambio climático en Ecuador.'
                  : `Reúne los 25 fragmentos (5 por misión) para unir "${climateRelic.relicName}".`}
              </div>
            </div>
          </div>
          {!isLocked && completedCount < 5 && (
            <button
              type="button"
              onClick={() => goNextPending(mission)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              <span>Siguiente misión</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {isLocked && (
            <button
              type="button"
              onClick={() => {
                const allFive = ([0, 1, 2, 3, 4] as MissionId[]).every(
                  (m) => getSubtopicFragmentCount(collectedFragments, m) > 0
                );
                setCelebration({
                  missionId: mission,
                  added: Math.max(1, getSubtopicFragmentCount(collectedFragments, mission)),
                  collectedSnapshot: collectedFragments,
                  allSubtopicsDone: allFive || collectedFragments.length >= FRAGMENTS_PER_RELIC,
                });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              <span>Ver entrega</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Per-Mission Intro Card with Artwork, Description & ¡Comenzar reto! */}
      {!missionStarted[mission] && !completed[mission] ? (
        <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl overflow-hidden border border-stone-200 bg-[#FAF7F0]">
          <div className="md:col-span-6 relative min-h-[210px] bg-stone-200">
            <img
              src={MISSION_META[mission].image}
              alt={MISSION_META[mission].title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold text-amber-800">
                Misión {mission + 1} de 5 · {MISSION_META[mission].maxPts} pts
              </div>
              <h4 className="font-display text-xl font-bold text-stone-900">
                {MISSION_META[mission].title}
              </h4>
              <p className="text-sm text-stone-700 leading-relaxed">
                {MISSION_META[mission].description}
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMissionStarted((prev) => ({ ...prev, [mission]: true }));
                }}
                className="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>¡Comenzar reto!</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>

      {/* MISSION 1: GLACIERS (+0.8 °C) */}
      {mission === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 relative rounded-2xl border border-stone-200 bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50 overflow-hidden p-4 min-h-[260px] flex flex-col justify-between">
            <div className="flex items-center justify-between z-10">
              <div className="bg-white/90 border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <Mountain className="w-4 h-4 text-sky-800" />
                Volcán Cotopaxi · Año <span className="font-mono text-amber-800">{year}</span>
              </div>
              <div className="bg-white/90 border border-stone-200 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-800 flex items-center gap-1 tabular-nums">
                <Thermometer className="w-4 h-4" />+{tempRise.toFixed(1).replace('.', ',')} °C
              </div>
            </div>

            {/* Live Shrinking Snowcap Volcano SVG */}
            <svg viewBox="0 0 400 185" className="w-full h-44" aria-label="Simulador de glaciar del Cotopaxi">
              <ellipse cx="200" cy="176" rx="190" ry="18" fill="#A8A29E" opacity="0.35" />
              <path d="M55 170 L170 40 L230 40 L345 170 Z" fill="#57534E" />
              <path d="M170 40 L200 170 L55 170 Z" fill="#44403C" opacity="0.6" />
              {/* Dynamic ice cap that shrinks visually from 1960 to 2016 */}
              <path
                d={`M170 40 L230 40 L${262 - progressYear * 28} ${102 - progressYear * 28} Q200 ${114 - progressYear * 30} ${138 + progressYear * 28} ${102 - progressYear * 28} Z`}
                fill="#F0F9FF"
                stroke="#BAE6FD"
                strokeWidth="2"
                className="transition-all duration-200"
              />
              {/* Meltwater streams */}
              {progressYear > 0.2 && (
                <path
                  d={`M175 ${96 - progressYear * 20} Q150 132 132 170 M225 ${96 - progressYear * 20} Q252 132 268 170`}
                  stroke="#38BDF8"
                  strokeWidth={2 + progressYear * 4}
                  fill="none"
                  opacity={0.75}
                />
              )}
              <rect x="356" y="34" width="16" height="110" rx="8" fill="#E7E5E4" stroke="#78716C" />
              <rect
                x="359"
                y={136 - progressYear * 88}
                width="10"
                height={8 + progressYear * 88}
                rx="5"
                fill={progressYear > 0.6 ? '#DC2626' : '#F59E0B'}
              />
              <circle cx="364" cy="144" r="10" fill={progressYear > 0.6 ? '#DC2626' : '#F59E0B'} />
            </svg>

            <div className="space-y-1.5 z-10 bg-white/90 rounded-xl p-3 border border-stone-200">
              <div className="flex justify-between text-xs font-bold text-stone-700">
                <span>1960</span>
                <span>Mueve para ver el deshielo (1960 → 2016)</span>
                <span>2016</span>
              </div>
              <input
                type="range"
                min={1960}
                max={2016}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full accent-amber-700 cursor-pointer"
                aria-label="Selector de año de retroceso glaciar"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <p className="text-sm text-stone-700 leading-relaxed">
              Desliza el tiempo hasta <strong>2006 o más</strong> y registra los tres datos reales de tu libro:
            </p>
            {[
              {
                key: 'temp' as const,
                label: 'Aumento de temperatura (1960–2006)',
                value: `+${tempRise.toFixed(1).replace('.', ',')} °C`,
                target: 'Meta: +0,8 °C',
              },
              {
                key: 'loss' as const,
                label: 'Pérdida glaciar en 10 años',
                value: `−${glacierLossPct} %`,
                target: 'Meta: −28 %',
              },
              {
                key: 'retreat' as const,
                label: 'Retroceso anual del Cotopaxi',
                value: `${retreatMeters} m/año`,
                target: 'Meta: 50 m/año',
              },
              {
                key: 'water' as const,
                label: 'Reserva de agua para ciudades',
                value: 'Agua dulce',
                target: 'Impacto en el consumo',
              },
              {
                key: 'paramo' as const,
                label: 'Aliado natural ante sequías',
                value: 'Páramos',
                target: 'Protección del ecosistema',
              },
            ].map((row) => {
              const locked = glacierLocked.includes(row.key);
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => checkGlacierCheckpoint(row.key)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 min-h-[58px] ${
                    locked
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                      : 'border-stone-200 bg-white hover:border-amber-600'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{row.label}</div>
                    <div className="text-[11px] text-stone-500">{row.target}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-bold tabular-nums">{row.value}</span>
                    {locked && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  </div>
                </button>
              );
            })}

            {glacierMsg && (
              <div className="rounded-xl bg-stone-100 border border-stone-200 p-3 text-xs font-medium text-stone-800">
                {glacierMsg}
              </div>
            )}

            {completed[0] && (
              <button
                type="button"
                onClick={() => goNextPending(0)}
                className="w-full min-h-[44px] rounded-xl bg-stone-900 text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-amber-700 cursor-pointer"
              >
                <span>Ir al Tema 2: Incendios</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* MISSION 2: 2011 DROUGHT & FOREST FIRES */}
      {mission === 1 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <span>
              Toca los <strong>5 focos de riesgo</strong> en la ladera seca para apagarlos y prevenir incendios como el largo verano de Quito en 2011 (mayo a noviembre).
            </span>
            <span className="font-bold text-amber-900 tabular-nums shrink-0">
              {extinguished.length} / {FIRE_SPOTS.length} controlados
            </span>
          </div>

          <div className="relative aspect-[16/9] max-h-[380px] w-full rounded-2xl overflow-hidden border-2 border-stone-300 bg-stone-900">
            <img
              src="/src/assets/images/u6_cli2_incendios_1797498471149.jpg"
              alt="Ladera seca en riesgo de incendio forestal"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {FIRE_SPOTS.map((spot) => {
              const done = extinguished.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleFireTap(spot.id, spot.label, spot.action)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] px-3 py-1.5 rounded-full border-2 font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                    done
                      ? 'bg-emerald-700 border-white text-white scale-95'
                      : 'bg-orange-600 hover:bg-orange-500 border-amber-200 text-white hover:scale-110'
                  }`}
                >
                  {done ? (
                    <>
                      <Droplets className="w-4 h-4" />
                      <span className="hidden sm:inline">Controlado</span>
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4" />
                      <span className="hidden sm:inline">Apagar</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {fireMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs sm:text-sm font-medium text-emerald-950">
              {fireMsg}
            </div>
          )}

          {completed[1] && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => goNextPending(1)}
                className="min-h-[44px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-amber-700 cursor-pointer"
              >
                <span>Ir al Tema 3: Lluvias desfasadas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MISSION 3: IRREGULAR RAINS & FARMING CALENDAR */}
      {mission === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-4 rounded-2xl overflow-hidden border border-stone-200 aspect-[4/3]">
              <img
                src="/src/assets/images/u6_cli3_lluvias_1797498472610.jpg"
                alt="Agricultor ecuatoriano ante lluvias irregulares"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800">
                <CalendarDays className="w-4 h-4" />
                Plan de siembra frente al desfase de lluvias
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">
                Primero toca una <strong>acción agrícola</strong> y luego el <strong>desafío climático</strong> donde mejor protege la cosecha de maíz.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {RAIN_ACTIONS.map((act) => {
                  const used = Object.keys(rainMatches).some(
                    (cid) =>
                      rainMatches[cid] &&
                      RAIN_CHALLENGES.find((c) => c.id === cid)?.correctActionId === act.id
                  );
                  const active = selectedRainAction === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      disabled={used}
                      onClick={() => {
                        playTap();
                        setSelectedRainAction(act.id);
                      }}
                      className={`px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 ${
                        active
                          ? 'bg-sky-700 text-white border-sky-900'
                          : 'bg-white text-stone-800 border-stone-300 hover:border-sky-600'
                      }`}
                    >
                      {act.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {RAIN_CHALLENGES.map((ch) => {
              const solved = Boolean(rainMatches[ch.id]);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleAssignRain(ch.id, ch.correctActionId)}
                  className={`rounded-2xl border-2 p-4 text-left transition-all cursor-pointer min-h-[120px] flex flex-col justify-between ${
                    solved
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : selectedRainAction
                      ? 'bg-sky-50/70 border-dashed border-sky-600 hover:bg-sky-100'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold flex items-center justify-between gap-2">
                      <span>{ch.challenge}</span>
                      {solved && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                    </div>
                    <p className="text-xs text-stone-600 mt-1">{ch.sub}</p>
                  </div>
                  <div className="mt-3 text-[11px] font-bold">
                    {solved
                      ? RAIN_ACTIONS.find((a) => a.id === ch.correctActionId)?.label
                      : selectedRainAction
                      ? 'Toca aquí para asignar'
                      : 'Selecciona una acción arriba'}
                  </div>
                </button>
              );
            })}
          </div>

          {rainMsg && (
            <div className="rounded-xl bg-stone-100 border border-stone-200 p-3 text-xs sm:text-sm font-medium text-stone-800">
              {rainMsg}
            </div>
          )}

          {completed[2] && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => goNextPending(2)}
                className="min-h-[44px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-amber-700 cursor-pointer"
              >
                <span>Ir al Tema 4: Salud y prevención</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MISSION 4: HEALTH — DENGUE, MALARIA, CHAGAS */}
      {mission === 3 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center bg-[#FAF7F0] border border-stone-200 rounded-2xl p-4">
            <img
              src="/src/assets/images/u6_cli4_salud_1797498564931.jpg"
              alt="Prevención sanitaria frente a enfermedades por mosquitos"
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-28 rounded-xl object-cover shrink-0 border border-stone-200"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                <ShieldCheck className="w-4 h-4" />
                Patio seguro contra dengue, malaria y Chagas
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">
                El calor y la humedad favorecen insectos que transmiten enfermedades. <strong>Elimina únicamente los 5 focos de riesgo</strong> y deja intactos los objetos de protección.
              </p>
              <div className="text-xs font-bold text-emerald-800 tabular-nums">
                Riesgos eliminados: {clearedRisks.length} / 5
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {HEALTH_ITEMS.map((item) => {
              const cleared = clearedRisks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleHealthTap(item)}
                  className={`rounded-2xl border-2 p-4 flex flex-col items-center text-center gap-2 transition-all cursor-pointer min-h-[146px] ${
                    cleared
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-stone-200 hover:border-amber-600'
                  }`}
                >
                  <div className="relative">
                    {renderHealthIcon(item.id)}
                    {cleared && (
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 bg-white rounded-full absolute -top-1 -right-2" />
                    )}
                  </div>
                  <div className="text-xs sm:text-sm font-bold leading-snug">{item.label}</div>
                  <div className="text-[11px] text-stone-500 leading-snug">
                    {cleared ? '¡Criadero eliminado!' : item.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {healthMsg && (
            <div
              className={`rounded-xl border p-3 text-xs sm:text-sm font-medium ${
                healthMsg.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-sky-50 border-sky-200 text-sky-950'
              }`}
            >
              {healthMsg.text}
            </div>
          )}

          {completed[3] && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => goNextPending(3)}
                className="min-h-[44px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-amber-700 cursor-pointer"
              >
                <span>Ir al Tema 5: Reciclaje escolar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MISSION 5: RECYCLING BELT + CLOTH BAG */}
      {mission === 4 && (
        <div className="space-y-4">
          {beltIdx < beltItems.length && beltItem ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-stone-700 bg-[#F3F1EC] rounded-xl px-4 py-2.5 border border-stone-200">
                <div className="inline-flex items-center gap-1.5 text-emerald-800">
                  <Recycle className="w-4 h-4" /> Residuo {beltIdx + 1} de {beltItems.length}
                </div>
                {beltNext ? (
                  <div className="inline-flex items-center gap-2 text-stone-600">
                    <span>Siguiente:</span>
                    <GameArtifactIcon id={beltNext.id} className="w-6 h-6" />
                    <span className="hidden sm:inline">{beltNext.label}</span>
                  </div>
                ) : (
                  <span className="text-emerald-800">¡Último residuo!</span>
                )}
              </div>

              <div className="relative rounded-2xl border-2 border-stone-300 bg-gradient-to-b from-[#F5F1E8] to-[#E5DDD0] overflow-hidden p-6 pb-10 flex flex-col items-center justify-center min-h-[210px]">
                <div className="absolute inset-x-0 bottom-0 h-7 bg-stone-800 flex items-center justify-around border-t-2 border-stone-600">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-4 h-4 rounded-full border-2 border-stone-500 bg-stone-700"
                    />
                  ))}
                </div>

                <div
                  className={`relative z-10 max-w-md w-full rounded-2xl border-2 p-4 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left shadow-md transition-transform ${
                    beltFlash?.ok
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950 scale-105'
                      : beltFlash && !beltFlash.ok
                      ? 'bg-rose-50 border-rose-500 text-rose-950'
                      : 'bg-white border-stone-300 text-stone-900'
                  }`}
                >
                  <div className="w-20 h-20 rounded-2xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-center shrink-0">
                    <GameArtifactIcon id={beltItem.id} className="w-16 h-16" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                      ¿A qué tacho cae?
                    </div>
                    <h4 className="font-display text-xl font-bold leading-snug">
                      {beltItem.label}
                    </h4>
                    <p className="text-xs opacity-85">
                      {beltFlash ? beltFlash.msg : beltItem.detail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {BINS.map((bin) => (
                  <button
                    key={bin.id}
                    type="button"
                    disabled={Boolean(beltFlash)}
                    onClick={() => dropIntoBin(bin.id)}
                    className={`min-h-[82px] rounded-2xl border-b-4 px-4 py-3 flex flex-col items-center justify-center gap-1 transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-60 shadow-xs ${bin.cls}`}
                  >
                    <Trash2 className="w-5 h-5" />
                    <span className="text-sm font-bold">{bin.label}</span>
                    <span className="text-xs opacity-90">{bin.sub}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <div className="space-y-1">
                <h4 className="font-display text-xl font-bold text-emerald-950">
                  ¡Cinta completada: {beltScore}/{beltItems.length} aciertos!
                </h4>
                <p className="text-sm text-emerald-900/90 max-w-md mx-auto">
                  Adiós a las fundas plásticas de un solo uso: llevar una bolsa de tela protege ríos y océanos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playCorrect();
                  setClothBagPledged(true);
                  if (isLocked) {
                    const allFive = ([0, 1, 2, 3, 4] as MissionId[]).every(
                      (m) => getSubtopicFragmentCount(collectedFragments, m) > 0
                    );
                    setCelebration({
                      missionId: 4,
                      added: Math.max(1, beltScore),
                      collectedSnapshot: collectedFragments,
                      allSubtopicsDone: allFive || collectedFragments.length >= FRAGMENTS_PER_RELIC,
                    });
                  } else {
                    goNextPending(4);
                  }
                }}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-amber-700 cursor-pointer"
              >
                <span>
                  {isLocked
                    ? 'Ver entrega de fragmento'
                    : clothBagPledged
                    ? 'Continuar'
                    : completedCount === 5
                    ? '¡Ver mi medalla final!'
                    : '¡Me sumo con bolsa de tela! → Siguiente tema'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
        </>
      )}

      {celebration && climateRelic && (
        <RelicFragmentCelebration
          relic={climateRelic}
          sceneIndex={celebration.missionId}
          sceneTitle={MISSION_META[celebration.missionId].title}
          totalScenes={5}
          addedCount={celebration.added}
          collectedFragments={celebration.collectedSnapshot}
          allSubtopicsDone={celebration.allSubtopicsDone}
          onAdvanceNextScene={celebration.missionId < 4 ? onAdvanceNextScene : undefined}
          onViewUnitMural={onViewUnitMural}
          onReturnToStory={onClose}
          onDismiss={() => setCelebration(null)}
        />
      )}
    </TopicGameShell>
  );
};
