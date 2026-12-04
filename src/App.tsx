import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { DeckShowcaseCard } from './components/DeckShowcaseCard';
import { DigitalBackground } from './components/DigitalBackground';
import { Header } from './components/Header';
import {
  RandomizerModal,
  type RandomPicksMap,
} from './components/RandomizerModal';
import { DECKS } from './data/decks';
import { useMediaQuery } from './hooks/useMediaQuery';
import {
  TAMERS,
  type DeckEntry,
  type TamerFilter,
  type TamerName,
} from './types/deck';

const AUTO_UNFOLD_QUERY =
  '(max-width: 768px), (hover: none) and (pointer: coarse)';
const COMPACT_WIDTH_QUERY = '(max-width: 768px)';
const NARROW_WIDTH_QUERY = '(max-width: 480px)';

function pickRandomDeck(
  pool: readonly DeckEntry[],
  previousDeckId?: string,
): DeckEntry | undefined {
  if (pool.length === 0) return undefined;
  if (pool.length === 1) return pool[0];

  const candidates = previousDeckId
    ? pool.filter((deck) => deck.id !== previousDeckId)
    : pool;
  const source = candidates.length > 0 ? candidates : pool;
  const randomIndex = Math.floor(Math.random() * source.length);
  return source[randomIndex];
}

export function App() {
  const [activeTamer, setActiveTamer] = useState<TamerFilter>('All');
  const [randomPicks, setRandomPicks] = useState<RandomPicksMap>({});
  const [isRandomizerOpen, setIsRandomizerOpen] = useState(false);

  const autoUnfoldOnScroll = useMediaQuery(AUTO_UNFOLD_QUERY);
  const isCompactWidth = useMediaQuery(COMPACT_WIDTH_QUERY);
  const isNarrowWidth = useMediaQuery(NARROW_WIDTH_QUERY);
  const stageSize = isNarrowWidth
    ? 'narrow'
    : isCompactWidth
      ? 'compact'
      : 'desktop';

  const decksByTamer = useMemo<Record<TamerName, readonly DeckEntry[]>>(() => {
    const grouped: Record<TamerName, DeckEntry[]> = {
      Mike: [],
      JR: [],
      Jussy: [],
    };

    for (const deck of DECKS) {
      grouped[deck.tamer].push(deck);
    }

    return grouped;
  }, []);

  const deckCounts = useMemo<Record<TamerFilter, number>>(
    () => ({
      All: DECKS.length,
      Mike: decksByTamer.Mike.length,
      JR: decksByTamer.JR.length,
      Jussy: decksByTamer.Jussy.length,
    }),
    [decksByTamer],
  );

  const visibleDecks = useMemo(() => {
    if (activeTamer === 'All') {
      return DECKS;
    }
    return decksByTamer[activeTamer];
  }, [activeTamer, decksByTamer]);

  const hasRandomPicks = useMemo(
    () => TAMERS.some((tamer) => randomPicks[tamer] !== undefined),
    [randomPicks],
  );

  const handleRollTamer = useCallback(
    (tamer: TamerName) => {
      const pool = decksByTamer[tamer];
      setRandomPicks((prev) => {
        const current = prev[tamer];
        const chosen = pickRandomDeck(pool, current?.deck.id);
        if (!chosen) return prev;
        return {
          ...prev,
          [tamer]: {
            deck: chosen,
            rollCount: (current?.rollCount ?? 0) + 1,
          },
        };
      });
    },
    [decksByTamer],
  );

  const handleRollAll = useCallback(() => {
    setRandomPicks((prev) => {
      const next: RandomPicksMap = { ...prev };
      for (const tamer of TAMERS) {
        const pool = decksByTamer[tamer];
        const current = prev[tamer];
        const chosen = pickRandomDeck(pool, current?.deck.id);
        if (chosen) {
          next[tamer] = {
            deck: chosen,
            rollCount: (current?.rollCount ?? 0) + 1,
          };
        }
      }
      return next;
    });
  }, [decksByTamer]);

  const handleClearPicks = useCallback(() => {
    setRandomPicks({});
  }, []);

  const handleOpenRandomizer = useCallback(() => {
    setIsRandomizerOpen(true);
  }, []);

  const handleCloseRandomizer = useCallback(() => {
    setIsRandomizerOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="vault-app">
        <DigitalBackground />

        <Header
          activeTamer={activeTamer}
          onSelectTamer={setActiveTamer}
          deckCounts={deckCounts}
          onOpenRandomizer={handleOpenRandomizer}
          hasRandomPicks={hasRandomPicks}
        />

        <div className="vault-shell">
          <main className="vault-main">
            <div className="vault-status-bar">
              <span className="vault-status-bar__text">
                {activeTamer === 'All'
                  ? `SHOWING ALL TAMERS (${TAMERS.join(' / ')})`
                  : `TAMER ARCHIVE // ${activeTamer.toUpperCase()}`}
              </span>
              <span className="vault-status-bar__hint">
                {autoUnfoldOnScroll
                  ? 'Scroll to unfold decks • Tap to open decklist'
                  : 'Hover a deck to unfold • Click to open decklist'}
              </span>
            </div>

            <motion.section
              layout
              className="deck-grid"
              aria-label="Digimon TCG decks"
            >
              <AnimatePresence mode="popLayout">
                {visibleDecks.map((deck, index) => (
                  <DeckShowcaseCard
                    key={deck.id}
                    deck={deck}
                    index={index}
                    isRandomPick={randomPicks[deck.tamer]?.deck.id === deck.id}
                    autoUnfoldOnScroll={autoUnfoldOnScroll}
                    stageSize={stageSize}
                  />
                ))}
              </AnimatePresence>
            </motion.section>
          </main>
        </div>

        <RandomizerModal
          isOpen={isRandomizerOpen}
          onClose={handleCloseRandomizer}
          decksByTamer={decksByTamer}
          randomPicks={randomPicks}
          onRollTamer={handleRollTamer}
          onRollAll={handleRollAll}
          onClearPicks={handleClearPicks}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
