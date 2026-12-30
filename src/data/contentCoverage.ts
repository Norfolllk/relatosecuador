import { TopicStory, UnitId } from '../types/curriculum';
import { GLOSSARY } from './glossary';
import { GLOSSARY_IMAGES } from './glossaryImages';
import { resolveSceneConceptGalleryMatches } from './keyConceptGalleryMatch';
import { KEY_CONCEPT_PHOTOS } from './keyConceptImages';

export interface PendingConceptItem {
  storyId: string;
  storyTitle: string;
  sceneId: string;
  sceneIndex: number;
  sceneTitle: string;
  conceptIndex: number;
  conceptText: string;
}

export interface UnitConceptCoverage {
  unitId: UnitId;
  totalConcepts: number;
  dedicatedCount: number;
  galleryCount: number;
  pendingCount: number;
  coveredCount: number;
  pendingItems: PendingConceptItem[];
}

export interface GlossaryCoverageSummary {
  totalTerms: number;
  illustratedTerms: number;
}

export function computeGlossaryCoverage(
  glossaryOverrides?: Record<string, string>
): GlossaryCoverageSummary {
  const illustratedTerms = GLOSSARY.filter((g) =>
    Boolean(glossaryOverrides?.[g.term] ?? GLOSSARY_IMAGES[g.term])
  ).length;
  return {
    totalTerms: GLOSSARY.length,
    illustratedTerms,
  };
}

export function computeConceptCoverageByUnit(
  stories: TopicStory[],
  conceptImageOverrides?: Record<string, string>
): UnitConceptCoverage[] {
  const unitOrder: UnitId[] = ['u3', 'u4', 'u5', 'u6'];
  const map = new Map<UnitId, UnitConceptCoverage>();
  for (const unitId of unitOrder) {
    map.set(unitId, {
      unitId,
      totalConcepts: 0,
      dedicatedCount: 0,
      galleryCount: 0,
      pendingCount: 0,
      coveredCount: 0,
      pendingItems: [],
    });
  }

  for (const story of stories) {
    const bucket = map.get(story.unitId);
    if (!bucket) continue;

    story.scenes.forEach((scene, sceneIdx) => {
      const skipIndices = new Set<number>();
      scene.keyConcepts.forEach((_, kcIdx) => {
        const key = `${scene.id}::${kcIdx}`;
        if (conceptImageOverrides?.[key] || KEY_CONCEPT_PHOTOS[key]) {
          skipIndices.add(kcIdx);
        }
      });

      const matches = resolveSceneConceptGalleryMatches(
        story.id,
        sceneIdx,
        scene.keyConcepts,
        skipIndices
      );

      scene.keyConcepts.forEach((conceptText, kcIdx) => {
        const key = `${scene.id}::${kcIdx}`;
        bucket.totalConcepts += 1;

        if (conceptImageOverrides?.[key] || KEY_CONCEPT_PHOTOS[key]) {
          bucket.dedicatedCount += 1;
          bucket.coveredCount += 1;
        } else if (matches[kcIdx]) {
          bucket.galleryCount += 1;
          bucket.coveredCount += 1;
        } else {
          bucket.pendingCount += 1;
          bucket.pendingItems.push({
            storyId: story.id,
            storyTitle: story.title,
            sceneId: scene.id,
            sceneIndex: sceneIdx,
            sceneTitle: scene.title,
            conceptIndex: kcIdx,
            conceptText,
          });
        }
      });
    });
  }

  return unitOrder.map((id) => map.get(id)!);
}
