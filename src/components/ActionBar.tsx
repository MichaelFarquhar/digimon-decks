import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Dices, RotateCcw, Shuffle } from 'lucide-react';
import { TAMER_ACCENTS } from '../styles/theme';
import { TAMERS, type DeckEntry, type TamerName } from '../types/deck';

export interface RandomPickResult {
  readonly deck: DeckEntry;
  readonly rollCount: number;
}

export type RandomPicksMap = Partial<Record<TamerName, RandomPickResult>>;

interface ActionBarProps {
  readonly randomPicks: RandomPicksMap;
  readonly deckCountsByTamer: Record<TamerName, number>;
  readonly onRollTamer: (tamer: TamerName) => void;
  readonly onRollAll: () => void;
  readonly onClearPicks: () => void;
}

export function ActionBar({
  randomPicks,
  deckCountsByTamer,
  onRollTamer,
  onRollAll,
  onClearPicks,
}: ActionBarProps) {
  const activePicks = TAMERS.filter((tamer) => randomPicks[tamer] !== undefined);
  const hasPicks = activePicks.length > 0;

  return (
    <section className="action-bar-wrap" aria-label="Deck actions and randomizer">
      <div className="action-bar">
        <div className="action-bar__group">
          <span className="action-bar__label">RANDOMIZER</span>
          <div className="action-bar__controls">
            {TAMERS.map((tamer) => {
              const accent = TAMER_ACCENTS[tamer];
              const count = deckCountsByTamer[tamer];
              const isPicked = randomPicks[tamer] !== undefined;

              return (
                <button
                  key={tamer}
                  type="button"
                  disabled={count === 0}
                  onClick={() => onRollTamer(tamer)}
                  className={`action-btn ${isPicked ? 'action-btn--picked' : ''}`}
                  style={
                    isPicked
                      ? {
                          borderColor: `${accent}77`,
                          boxShadow: `0 0 18px ${accent}28`,
                        }
                      : undefined
                  }
                  title={`Pick a random deck for ${tamer}`}
                >
                  <span
                    className="action-btn__dot"
                    style={{ backgroundColor: accent }}
                  />
                  <Dices size={14} />
                  <span>{tamer}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onRollAll}
              className="action-btn action-btn--primary"
            >
              <Shuffle size={14} />
              <span>Roll All</span>
            </button>
          </div>
        </div>

        {hasPicks && (
          <div className="action-bar__group action-bar__group--utilities">
            <button
              type="button"
              onClick={onClearPicks}
              className="action-btn action-btn--ghost"
              title="Clear randomized picks"
            >
              <RotateCcw size={14} />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      <AnimatePresence initial={false}>
        {hasPicks && (
          <motion.div
            className="random-results"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="random-results__inner">
              {activePicks.map((tamer) => {
                const pick = randomPicks[tamer];
                if (!pick) return null;
                const accent = TAMER_ACCENTS[tamer];

                return (
                  <motion.a
                    key={`${tamer}-${pick.rollCount}`}
                    href={pick.deck.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="random-result-chip"
                    initial={{ opacity: 0, scale: 0.92, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    style={{
                      borderColor: `${accent}66`,
                      backgroundColor: `${accent}14`,
                    }}
                  >
                    <span
                      className="random-result-chip__tamer"
                      style={{ color: accent }}
                    >
                      {tamer}
                    </span>
                    <span className="random-result-chip__sep">→</span>
                    <span className="random-result-chip__deck">
                      {pick.deck.name}
                    </span>
                    <ArrowUpRight size={14} className="random-result-chip__icon" />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
