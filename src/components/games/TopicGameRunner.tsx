import React from 'react';
import { TopicGameData } from '../../types/topicGames';
import { BackpackAndOrderGame } from './BackpackAndOrderGame';
import { BarterMarketGame } from './BarterMarketGame';
import { CensusSliderGame } from './CensusSliderGame';
import { ClimateBalanceGame } from './ClimateBalanceGame';
import { ClimateEcuadorFullGame } from './ClimateEcuadorFullGame';
import { ComicOrderGame } from './ComicOrderGame';
import { ConnectLinesGame } from './ConnectLinesGame';
import { CrosswordGame } from './CrosswordGame';
import { DecisionDeckGame } from './DecisionDeckGame';
import { FiveTopicGameHub } from './FiveTopicGameHub';
import { HiddenFindGame } from './HiddenFindGame';
import { LoomWeaverGame } from './LoomWeaverGame';
import { MazeRunnerGame } from './MazeRunnerGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { OceanPatrolGame } from './OceanPatrolGame';
import { TileSwapPuzzleGame } from './TileSwapPuzzleGame';
import { TimelineBuilderGame } from './TimelineBuilderGame';
import { WordSearchGame } from './WordSearchGame';

interface TopicGameRunnerProps {
  game: TopicGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
  relicFragments?: number[];
  onUnlockFragment?: (storyId: string, sceneIndex: number, earnedCount?: number) => void;
  /** When set, isolates only the game matching this exact scene index (0..4). */
  lockedSceneIndex?: number;
  /** Advances StoryReader to the next scene after delivering the fragment. */
  onAdvanceNextScene?: () => void;
  /** Opens the focused single-unit "Láminas por unidad" view after finishing all 5 topics/retos. */
  onViewUnitMural?: () => void;
}

export const TopicGameRunner: React.FC<TopicGameRunnerProps> = ({
  game,
  onFinish,
  onClose,
  relicFragments,
  onUnlockFragment,
  lockedSceneIndex,
  onAdvanceNextScene,
  onViewUnitMural,
}) => {
  if (game.engine === 'recycling-belt') {
    return (
      <ClimateEcuadorFullGame
        game={game}
        onFinish={onFinish}
        onClose={onClose}
        relicFragments={relicFragments}
        onUnlockFragment={onUnlockFragment}
        lockedSceneIndex={lockedSceneIndex}
        onAdvanceNextScene={onAdvanceNextScene}
        onViewUnitMural={onViewUnitMural}
      />
    );
  }

  return (
    <FiveTopicGameHub
      game={game}
      onFinish={onFinish}
      onClose={onClose}
      relicFragments={relicFragments}
      onUnlockFragment={onUnlockFragment}
      lockedSceneIndex={lockedSceneIndex}
      onAdvanceNextScene={onAdvanceNextScene}
      onViewUnitMural={onViewUnitMural}
      mainGameElement={(wrappedOnFinish) => {
        switch (game.engine) {
          case 'crop-puzzle':
          case 'stone-puzzle':
            return (
              <TileSwapPuzzleGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'timeline':
            return (
              <TimelineBuilderGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'hidden-find':
            return <HiddenFindGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />;
          case 'ocean-patrol':
            return (
              <OceanPatrolGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'connect-lines':
            return (
              <ConnectLinesGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'barter':
            return (
              <BarterMarketGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'memory':
            return (
              <MemoryMatchGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'loom-weaver':
            return (
              <LoomWeaverGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'backpack':
            return (
              <BackpackAndOrderGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'decision':
            return (
              <DecisionDeckGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'crossword':
            return <CrosswordGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />;
          case 'census':
            return (
              <CensusSliderGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'climate':
            return (
              <ClimateBalanceGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'maze':
            return <MazeRunnerGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />;
          case 'comic-order':
            return (
              <ComicOrderGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
          case 'wordsearch':
            return (
              <WordSearchGame game={game} onFinish={wrappedOnFinish} onClose={onClose} />
            );
        }
      }}
    />
  );
};
