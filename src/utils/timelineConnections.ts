import {
  BASE_ATLAS_ERAS,
  BASE_ATLAS_KIND_LABELS,
  BASE_ATLAS_STORIES,
  BASE_ATLAS_UNITS,
  BaseAtlasEntry,
  BaseAtlasEraId,
  BaseAtlasStoryMeta,
} from '../data/timelineAtlasBaseData';
import { UnitId } from '../types/curriculum';

export type ConnectionSubMode = 'temas' | 'tarjetas';

export type ConnectionRelationType =
  | 'vinculo'
  | 'tema'
  | 'epoca'
  | 'region'
  | 'etiqueta'
  | 'continuidad';

export const CONNECTION_TYPE_META: Record<
  ConnectionRelationType,
  { label: string; shortLabel: string; color: string; hint: string }
> = {
  vinculo: {
    label: 'Vínculo directo',
    shortLabel: 'Vínculo',
    color: '#FF5C7A',
    hint: 'Conectado mediante un lugar principal o sitio de referencia común.',
  },
  tema: {
    label: 'Mismo tema',
    shortLabel: 'Tema',
    color: '#C58CFF',
    hint: 'Forman parte del mismo capítulo o relato del libro.',
  },
  epoca: {
    label: 'Misma época',
    shortLabel: 'Época',
    color: '#FFD84D',
    hint: 'Ocurren en el mismo periodo histórico o geológico.',
  },
  region: {
    label: 'Misma región',
    shortLabel: 'Región',
    color: '#29C5F6',
    hint: 'Comparten territorio geográfico o paisaje natural del Ecuador.',
  },
  etiqueta: {
    label: 'Eje compartido',
    shortLabel: 'Eje común',
    color: '#2FD98B',
    hint: 'Desarrollan conceptos, prácticas o temas transversales en común.',
  },
  continuidad: {
    label: 'Continuidad histórica',
    shortLabel: 'Continuidad',
    color: '#FF9A3D',
    hint: 'Un proceso explica, transforma o precede directamente al otro.',
  },
};

export const CONNECTION_TYPE_ORDER: ConnectionRelationType[] = [
  'vinculo',
  'tema',
  'epoca',
  'region',
  'etiqueta',
  'continuidad',
];

export interface TopicNode {
  id: string;
  unitId: UnitId;
  unitLabel: string;
  unitColor: string;
  title: string;
  pages?: string;
  entries: BaseAtlasEntry[];
  eras: BaseAtlasEraId[];
  regions: string[];
  topTags: string[];
  linkedSiteIds: string[];
  minYear: number;
  maxYear: number;
  coverEntry: BaseAtlasEntry | null;
  summary: string;
}

export interface TopicConnection {
  id: string;
  targetId: string;
  target: TopicNode;
  primaryType: ConnectionRelationType;
  types: ConnectionRelationType[];
  strength: number;
  sharedEras: string[];
  sharedRegions: string[];
  sharedTags: string[];
  sharedSites: string[];
  headline: string;
  description: string;
  explanation: string;
}

export interface EntryConnection {
  id: string;
  target: BaseAtlasEntry;
  primaryType: ConnectionRelationType;
  types: ConnectionRelationType[];
  strength: number;
  sharedDetails: string[];
  headline: string;
  description: string;
  explanation: string;
}

const UNIT_COLORS: Record<UnitId, string> = {
  u3: '#FFC907',
  u4: '#06C7E8',
  u5: '#FF4F93',
  u6: '#C987FF',
};

const ERA_LABEL_MAP: Record<string, string> = Object.fromEntries(
  BASE_ATLAS_ERAS.map((e) => [e.id, e.label])
);

const ERA_INDEX_MAP: Record<string, number> = Object.fromEntries(
  BASE_ATLAS_ERAS.map((e, i) => [e.id, i])
);

const STORY_MAP: Record<string, BaseAtlasStoryMeta> = Object.fromEntries(
  BASE_ATLAS_STORIES.map((s) => [s.id, s])
);

const UNIT_TITLE_MAP: Record<string, string> = Object.fromEntries(
  BASE_ATLAS_UNITS.map((u) => [u.id, `Unidad ${u.number}: ${u.title}`])
);

function normalizeRegion(raw: string): string {
  const s = (raw || '').toLowerCase();
  if (s.includes('galápagos') || s.includes('galapagos')) return 'Galápagos';
  if (s.includes('amazon') || s.includes('oriente')) return 'Amazonía';
  if (s.includes('costa') || s.includes('litoral') || s.includes('guayas') || s.includes('manabí') || s.includes('esmeraldas') || s.includes('santa elena'))
    return 'Costa';
  if (s.includes('sierra') || s.includes('andes') || s.includes('quito') || s.includes('cuenca') || s.includes('cotopaxi') || s.includes('imbabura') || s.includes('cañar') || s.includes('chimborazo'))
    return 'Sierra';
  if (s.includes('perú') || s.includes('cajamarca') || s.includes('cusco') || s.includes('américa') || s.includes('mundo'))
    return 'Ámbito andino / mundial';
  return raw.split('·')[0].trim() || 'Ecuador';
}

function getCleanTags(tags: string[]): string[] {
  return tags
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !/^u\d+$/i.test(t));
}

function getEntryStoryTitle(entry: BaseAtlasEntry): string {
  return STORY_MAP[entry.storyId]?.title ?? UNIT_TITLE_MAP[entry.unitId] ?? entry.unitId.toUpperCase();
}

function buildStorySummary(storyEntries: BaseAtlasEntry[]): string {
  if (storyEntries.length === 0) return 'Tema del atlas histórico y geográfico del Ecuador.';
  const eraLabels = [...new Set(storyEntries.map((e) => ERA_LABEL_MAP[e.geo.era]).filter(Boolean))];
  const regions = [...new Set(storyEntries.map((e) => normalizeRegion(e.geo.regionLabel)))];
  const sampleNames = storyEntries
    .slice(0, 3)
    .map((e) => e.name)
    .join(', ');
  return `Reúne ${storyEntries.length} ${storyEntries.length === 1 ? 'tarjeta' : 'tarjetas'} sobre ${sampleNames}${
    storyEntries.length > 3 ? ' y más' : ''
  }. Recorre ${eraLabels.slice(0, 2).join(' y ')} en ${regions.slice(0, 2).join(', ')}.`;
}

export function buildTopicNodes(entries: BaseAtlasEntry[]): TopicNode[] {
  const byStory = new Map<string, BaseAtlasEntry[]>();
  for (const e of entries) {
    const key = e.storyId || `${e.unitId}-general`;
    const list = byStory.get(key) ?? [];
    list.push(e);
    byStory.set(key, list);
  }

  const orderedIds: string[] = [];
  for (const s of BASE_ATLAS_STORIES) {
    if (byStory.has(s.id)) orderedIds.push(s.id);
  }
  for (const key of byStory.keys()) {
    if (!orderedIds.includes(key)) orderedIds.push(key);
  }

  return orderedIds.map((storyId) => {
    const list = byStory.get(storyId) ?? [];
    const meta = STORY_MAP[storyId];
    const unitId = (meta?.unitId ?? list[0]?.unitId ?? 'u3') as UnitId;
    const eraSet = new Set<BaseAtlasEraId>();
    const regionSet = new Set<string>();
    const tagCount = new Map<string, number>();
    const siteSet = new Set<string>();
    let minYear = Infinity;
    let maxYear = -Infinity;

    for (const e of list) {
      if (e.geo.era) eraSet.add(e.geo.era);
      regionSet.add(normalizeRegion(e.geo.regionLabel));
      for (const t of getCleanTags(e.tags)) {
        const key = t.toLowerCase();
        tagCount.set(key, (tagCount.get(key) ?? 0) + 1);
      }
      if (e.linkedSiteId) siteSet.add(e.linkedSiteId);
      if (e.id.startsWith('lp-')) siteSet.add(e.id.slice(3));
      if (typeof e.geo.sortYear === 'number') {
        minYear = Math.min(minYear, e.geo.sortYear);
        maxYear = Math.max(maxYear, e.geo.sortYear);
      }
    }

    const topTags = [...tagCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag]) => tag);

    const coverEntry =
      list.find((e) => e.kind === 'principal') ??
      list.find((e) => e.kind === 'cultura') ??
      list[0] ??
      null;

    return {
      id: storyId,
      unitId,
      unitLabel: UNIT_TITLE_MAP[unitId] ?? unitId.toUpperCase(),
      unitColor: UNIT_COLORS[unitId] ?? '#06C7E8',
      title: meta?.title ?? `Temas de ${unitId.toUpperCase()}`,
      entries: list,
      eras: [...eraSet],
      regions: [...regionSet],
      topTags,
      linkedSiteIds: [...siteSet],
      minYear: Number.isFinite(minYear) ? minYear : 0,
      maxYear: Number.isFinite(maxYear) ? maxYear : 0,
      coverEntry,
      summary: buildStorySummary(list),
    };
  });
}

export function buildTopicConnections(
  source: TopicNode,
  allTopics: TopicNode[]
): TopicConnection[] {
  const sourceEraSet = new Set(source.eras);
  const sourceRegionSet = new Set(source.regions);
  const sourceTagSet = new Set(source.topTags);
  const sourceSiteSet = new Set(source.linkedSiteIds);
  const sourceEraIndices = source.eras.map((e) => ERA_INDEX_MAP[e] ?? 99);

  const results: TopicConnection[] = [];

  for (const target of allTopics) {
    if (target.id === source.id) continue;

    const sharedSites = target.linkedSiteIds.filter((s) => sourceSiteSet.has(s));
    const sharedEras = target.eras
      .filter((e) => sourceEraSet.has(e))
      .map((e) => ERA_LABEL_MAP[e] ?? e);
    const sharedRegions = target.regions.filter((r) => sourceRegionSet.has(r));
    const sharedTags = target.topTags.filter((t) => sourceTagSet.has(t));
    const sameUnit = target.unitId === source.unitId;

    const targetEraIndices = target.eras.map((e) => ERA_INDEX_MAP[e] ?? 99);
    const hasContinuity = sourceEraIndices.some((si) =>
      targetEraIndices.some((ti) => Math.abs(si - ti) === 1)
    );

    const types: ConnectionRelationType[] = [];
    let strength = 0;

    if (sharedSites.length > 0) {
      types.push('vinculo');
      strength += sharedSites.length * 40;
    }
    if (sameUnit) {
      types.push('tema');
      strength += 20;
    }
    if (sharedEras.length > 0) {
      types.push('epoca');
      strength += sharedEras.length * 24;
    }
    if (sharedRegions.length > 0) {
      types.push('region');
      strength += sharedRegions.length * 16;
    }
    if (sharedTags.length > 0) {
      types.push('etiqueta');
      strength += sharedTags.length * 14;
    }
    if (hasContinuity && sharedEras.length === 0) {
      types.push('continuidad');
      strength += 18;
    }

    if (types.length === 0) continue;

    const primaryType = types[0];
    const reasonParts: string[] = [];
    const explainParts: string[] = [];

    if (sharedSites.length > 0) {
      const niceSites = sharedSites.slice(0, 2).map((s) => s.replace(/_/g, ' ')).join(', ');
      reasonParts.push(`lugar principal en común (${niceSites})`);
      explainParts.push(
        `Ambos temas estudian el mismo punto de referencia del atlas (${niceSites}), conectando sus procesos históricos y geográficos.`
      );
    }
    if (sharedEras.length > 0) {
      reasonParts.push(`misma época (${sharedEras.slice(0, 2).join(', ')})`);
      explainParts.push(
        `Sus relatos suceden durante ${sharedEras.slice(0, 2).join(' y ')}, permitiendo comparar lo que pasaba al mismo tiempo en distintos lugares.`
      );
    }
    if (sharedRegions.length > 0) {
      reasonParts.push(`territorio compartido (${sharedRegions.slice(0, 2).join(', ')})`);
      explainParts.push(
        `Se desarrollan en ${sharedRegions.slice(0, 2).join(' y ')}, mostrando cómo el mismo paisaje influyó en culturas, hechos y recursos.`
      );
    }
    if (sharedTags.length > 0) {
      reasonParts.push(`ejes en común (${sharedTags.slice(0, 3).join(', ')})`);
      explainParts.push(
        `Comparten conceptos clave como ${sharedTags.slice(0, 3).join(', ')}, lo que ayuda a entender causas, técnicas y legado común.`
      );
    }
    if (sameUnit) {
      explainParts.push(
        `Pertenecen a la misma unidad (${source.unitLabel}) y se complementan para dar una visión completa del módulo.`
      );
    } else if (hasContinuity && sharedEras.length === 0) {
      reasonParts.push('etapas consecutivas');
      explainParts.push(
        `Representan momentos seguidos en la línea de tiempo: los cambios de "${source.title}" ayudan a explicar el escenario de "${target.title}".`
      );
    }

    const headline =
      reasonParts.length > 0
        ? `Conectados por ${reasonParts.slice(0, 2).join(' y ')}`
        : `Relación dentro de ${source.unitLabel}`;

    results.push({
      id: `${source.id}->${target.id}`,
      targetId: target.id,
      target,
      primaryType,
      types,
      strength,
      sharedEras,
      sharedRegions,
      sharedTags,
      sharedSites,
      headline,
      description: target.summary,
      explanation: explainParts.join(' '),
    });
  }

  return results.sort((a, b) => b.strength - a.strength || a.target.title.localeCompare(b.target.title, 'es'));
}

export function buildEntryConnections(
  source: BaseAtlasEntry,
  allEntries: BaseAtlasEntry[]
): EntryConnection[] {
  const sourceRegion = normalizeRegion(source.geo.regionLabel);
  const sourceTags = new Set(getCleanTags(source.tags).map((t) => t.toLowerCase()));
  const sourceEraIdx = ERA_INDEX_MAP[source.geo.era] ?? 99;
  const sourceSite = source.linkedSiteId ?? (source.id.startsWith('lp-') ? source.id.slice(3) : null);
  const sourceStoryTitle = getEntryStoryTitle(source);

  const results: EntryConnection[] = [];

  for (const target of allEntries) {
    if (target.id === source.id) continue;

    const targetRegion = normalizeRegion(target.geo.regionLabel);
    const targetTags = getCleanTags(target.tags);
    const sharedTags = targetTags.filter((t) => sourceTags.has(t.toLowerCase()));
    const targetEraIdx = ERA_INDEX_MAP[target.geo.era] ?? 99;
    const targetSite = target.linkedSiteId ?? (target.id.startsWith('lp-') ? target.id.slice(3) : null);

    const directSiteLink = Boolean(
      (sourceSite && targetSite && sourceSite === targetSite) ||
        source.linkedSiteId === target.id.replace(/^lp-/, '') ||
        target.linkedSiteId === source.id.replace(/^lp-/, '')
    );
    const sameStory = Boolean(source.storyId && source.storyId === target.storyId);
    const sameEra = source.geo.era === target.geo.era;
    const sameRegion = sourceRegion === targetRegion;
    const isSequentialEra = !sameEra && Math.abs(sourceEraIdx - targetEraIdx) === 1;

    const types: ConnectionRelationType[] = [];
    const sharedDetails: string[] = [];
    let strength = 0;

    if (directSiteLink) {
      types.push('vinculo');
      sharedDetails.push('Mismo sitio principal');
      strength += 65;
    }
    if (sameStory) {
      types.push('tema');
      sharedDetails.push(`Capítulo: ${sourceStoryTitle}`);
      strength += 42;
    }
    if (sameEra) {
      types.push('epoca');
      sharedDetails.push(ERA_LABEL_MAP[source.geo.era] ?? source.geo.era);
      strength += 28;
    }
    if (sameRegion) {
      types.push('region');
      sharedDetails.push(sourceRegion);
      strength += 20;
    }
    if (sharedTags.length > 0) {
      types.push('etiqueta');
      sharedDetails.push(...sharedTags.slice(0, 3));
      strength += sharedTags.length * 16;
    }
    if (isSequentialEra && (sameRegion || sharedTags.length > 0 || sameStory)) {
      types.push('continuidad');
      sharedDetails.push('Época consecutiva');
      strength += 18;
    }

    if (types.length === 0) continue;

    const primaryType = types[0];
    const explainParts: string[] = [];

    if (directSiteLink) {
      explainParts.push(
        `Esta tarjeta y "${target.name}" representan el mismo lugar clave en el mapa y se complementan entre la vista histórica y el sitio de referencia.`
      );
    }
    if (sameStory) {
      explainParts.push(
        `Ambas pertenecen al capítulo "${sourceStoryTitle}", por lo que ayudan a seguir paso a paso la historia del tema.`
      );
    }
    if (sameEra) {
      explainParts.push(
        `Coinciden en la época "${ERA_LABEL_MAP[source.geo.era] ?? source.geo.era}", mostrando hechos o lugares que convivieron en el tiempo.`
      );
    } else if (isSequentialEra) {
      const relationWord = targetEraIdx > sourceEraIdx ? 'continúa y transforma' : 'prepara el contexto de';
      explainParts.push(
        `Están en épocas seguidas: "${source.name}" ${relationWord} lo que ocurre en "${target.name}".`
      );
    }
    if (sameRegion) {
      explainParts.push(
        `Comparten la región ${sourceRegion}, vinculando cómo el entorno geográfico moldeó la vida y los acontecimientos.`
      );
    }
    if (sharedTags.length > 0) {
      explainParts.push(
        `Se enlazan mediante ${sharedTags.slice(0, 3).map((t) => `"${t}"`).join(', ')}, un eje temático que conecta ambas tarjetas (${BASE_ATLAS_KIND_LABELS[target.kind]}).`
      );
    }

    const headline = directSiteLink
      ? 'Vínculo directo en el mapa'
      : sameStory && sameEra
        ? 'Mismo capítulo y época'
        : sameStory
          ? 'Parte del mismo tema'
          : sameEra && sameRegion
            ? `Coinciden en ${sourceRegion} y época`
            : sameEra
              ? `Misma época (${ERA_LABEL_MAP[source.geo.era] ?? ''})`
              : isSequentialEra
                ? 'Continuidad histórica'
                : sameRegion
                  ? `Misma región (${sourceRegion})`
                  : `Eje común: ${sharedTags[0] ?? 'Atlas'}`;

    results.push({
      id: `${source.id}->${target.id}`,
      target,
      primaryType,
      types,
      strength,
      sharedDetails: [...new Set(sharedDetails)].slice(0, 4),
      headline,
      description: target.summary,
      explanation: explainParts.join(' '),
    });
  }

  return results.sort((a, b) => b.strength - a.strength || a.target.name.localeCompare(b.target.name, 'es'));
}

export { getEntryStoryTitle, normalizeRegion };
