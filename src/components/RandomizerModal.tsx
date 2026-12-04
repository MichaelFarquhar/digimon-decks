import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Dices,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DIGIMON_COLOR_THEMES,
  TAMER_ACCENTS,
  getDeckTheme,
} from '../styles/theme';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { TAMERS, type DeckEntry, type TamerName } from '../types/deck';
import { DeckCardVisual } from './DeckCardVisual';

export interface RandomPickResult {
  readonly deck: DeckEntry;
  readonly rollCount: number;
}

export type RandomPicksMap = Partial<Record<TamerName, RandomPickResult>>;

interface RandomizerModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly decksByTamer: Record<TamerName, readonly DeckEntry[]>;
  readonly randomPicks: RandomPicksMap;
  readonly onRollTamer: (tamer: TamerName) => void;
  readonly onRollAll: () => void;
  readonly onClearPicks: () => void;
}

type TamerBoolMap = Record<TamerName, boolean>;
type TamerNumberMap = Record<TamerName, number>;

const INITIAL_ROLLING: TamerBoolMap = {
  Mike: false,
  JR: false,
  Jussy: false,
};

const INITIAL_REVEALS: TamerNumberMap = {
  Mike: 0,
  JR: 0,
  Jussy: 0,
};

const SHUFFLE_INTERVAL_MS = 72;
const SINGLE_ROLL_DURATION_MS = 680;
const STAGGER_LOCK_DELAYS_MS: Record<TamerName, number> = {
  Mike: 680,
  JR: 960,
  Jussy: 1240,
};

function pickDifferentDeck(
  pool: readonly DeckEntry[],
  excludeId?: string,
): DeckEntry | undefined {
  if (pool.length === 0) return undefined;
  if (pool.length === 1) return pool[0];
  const candidates = excludeId
    ? pool.filter((deck) => deck.id !== excludeId)
    : pool;
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function RandomizerModal({
  isOpen,
  onClose,
  decksByTamer,
  randomPicks,
  onRollTamer,
  onRollAll,
  onClearPicks,
}: RandomizerModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const isCompactModal = useMediaQuery('(max-width: 860px)');
  const [rollingTamers, setRollingTamers] =
    useState<TamerBoolMap>(INITIAL_ROLLING);
  const [previewDecks, setPreviewDecks] = useState<
    Partial<Record<TamerName, DeckEntry>>
  >({});
  const [revealCounts, setRevealCounts] =
    useState<TamerNumberMap>(INITIAL_REVEALS);

  const timersRef = useRef<Partial<Record<TamerName, number>>>({});
  const intervalsRef = useRef<Partial<Record<TamerName, number>>>({});
  const wasOpenRef = useRef(false);

  const isAnyRolling = TAMERS.some((tamer) => rollingTamers[tamer]);

  const clearTamerTimers = useCallback((tamer: TamerName) => {
    const timeoutId = timersRef.current[tamer];
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
      delete timersRef.current[tamer];
    }
    const intervalId = intervalsRef.current[tamer];
    if (intervalId !== undefined) {
      window.clearInterval(intervalId);
      delete intervalsRef.current[tamer];
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const tamer of TAMERS) {
      clearTamerTimers(tamer);
    }
  }, [clearTamerTimers]);

  const animateTamerSlot = useCallback(
    (tamer: TamerName, durationMs: number) => {
      clearTamerTimers(tamer);
      const pool = decksByTamer[tamer];
      if (pool.length === 0) return;

      if (prefersReducedMotion) {
        setRollingTamers((prev) => ({ ...prev, [tamer]: false }));
        setPreviewDecks((prev) => ({ ...prev, [tamer]: undefined }));
        setRevealCounts((prev) => ({ ...prev, [tamer]: prev[tamer] + 1 }));
        return;
      }

      setRollingTamers((prev) => ({ ...prev, [tamer]: true }));
      setPreviewDecks((prev) => ({
        ...prev,
        [tamer]: pickDifferentDeck(pool, prev[tamer]?.id),
      }));

      intervalsRef.current[tamer] = window.setInterval(() => {
        setPreviewDecks((prev) => ({
          ...prev,
          [tamer]: pickDifferentDeck(pool, prev[tamer]?.id),
        }));
      }, SHUFFLE_INTERVAL_MS);

      timersRef.current[tamer] = window.setTimeout(() => {
        clearTamerTimers(tamer);
        setRollingTamers((prev) => ({ ...prev, [tamer]: false }));
        setPreviewDecks((prev) => ({ ...prev, [tamer]: undefined }));
        setRevealCounts((prev) => ({ ...prev, [tamer]: prev[tamer] + 1 }));
      }, durationMs);
    },
    [clearTamerTimers, decksByTamer, prefersReducedMotion],
  );

  const triggerRollAll = useCallback(() => {
    onRollAll();
    for (const tamer of TAMERS) {
      animateTamerSlot(tamer, STAGGER_LOCK_DELAYS_MS[tamer]);
    }
  }, [animateTamerSlot, onRollAll]);

  const triggerRollSingle = useCallback(
    (tamer: TamerName) => {
      onRollTamer(tamer);
      animateTamerSlot(tamer, SINGLE_ROLL_DURATION_MS);
    },
    [animateTamerSlot, onRollTamer],
  );

  // Trigger a fresh randomized roll for all 3 players whenever the modal opens
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      triggerRollAll();
    } else if (!isOpen && wasOpenRef.current) {
      clearAllTimers();
      setRollingTamers(INITIAL_ROLLING);
      setPreviewDecks({});
    }
    wasOpenRef.current = isOpen;
  }, [clearAllTimers, isOpen, triggerRollAll]);

  // Clean up timers on unmount
  useEffect(() => clearAllTimers, [clearAllTimers]);

  // Escape key & body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleClearAndClose = () => {
    clearAllTimers();
    setRollingTamers(INITIAL_ROLLING);
    onClearPicks();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="randomizer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="randomizer-modal-title"
            className="randomizer-modal"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="randomizer-modal__top-bar" aria-hidden="true" />

            {/* Modal Header */}
            <header className="randomizer-modal__header">
              <div className="randomizer-modal__title-group">
                <motion.div
                  className="randomizer-modal__emblem"
                  animate={
                    isAnyRolling
                      ? {
                          rotate: [0, -16, 16, -12, 12, 0],
                          scale: [1, 1.08, 0.96, 1.06, 1],
                        }
                      : { rotate: 0, scale: 1 }
                  }
                  transition={
                    isAnyRolling
                      ? {
                          duration: 0.42,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : { duration: 0.25 }
                  }
                  aria-hidden="true"
                >
                  <Dices size={20} strokeWidth={2.2} />
                </motion.div>
                <div>
                  <h2
                    id="randomizer-modal-title"
                    className="randomizer-modal__title"
                  >
                    Matchup <span>Randomizer</span>
                  </h2>
                  <p className="randomizer-modal__status">
                    {isAnyRolling ? (
                      <>
                        <Sparkles size={12} className="randomizer-spin-slow" />
                        <span>SHUFFLING DECKS FOR ALL 3 TAMERS...</span>
                      </>
                    ) : (
                      <span>ALL 3 TAMERS LOCKED IN // READY TO DUEL</span>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="randomizer-close-btn"
                aria-label="Close randomizer"
              >
                <X size={18} />
              </button>
            </header>

            {/* 3-Player Deck Selection Grid */}
            <div className="randomizer-modal__body">
              <div className="randomizer-grid">
                {TAMERS.map((tamer, slotIndex) => {
                  const isRolling = rollingTamers[tamer];
                  const activeDeck = isRolling
                    ? (previewDecks[tamer] ??
                      randomPicks[tamer]?.deck ??
                      decksByTamer[tamer][0])
                    : (randomPicks[tamer]?.deck ?? decksByTamer[tamer][0]);
                  const tamerAccent = TAMER_ACCENTS[tamer];
                  const deckTheme = activeDeck
                    ? getDeckTheme(activeDeck.colors)
                    : undefined;
                  const revealKey = revealCounts[tamer];

                  return (
                    <motion.article
                      key={tamer}
                      className={`randomizer-slot ${isRolling ? 'randomizer-slot--rolling' : 'randomizer-slot--locked'}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={
                        isRolling
                          ? {
                              opacity: 1,
                              y: 0,
                              x: [0, -3.5, 3.5, -2.5, 2.5, 0],
                              rotate: [0, -0.9, 0.9, -0.6, 0.6, 0],
                            }
                          : {
                              opacity: 1,
                              y: 0,
                              x: 0,
                              rotate: 0,
                            }
                      }
                      transition={
                        isRolling
                          ? {
                              x: {
                                duration: 0.26,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              },
                              rotate: {
                                duration: 0.26,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              },
                              opacity: { duration: 0.2 },
                            }
                          : {
                              type: 'spring',
                              stiffness: 380,
                              damping: 24,
                              delay: slotIndex * 0.04,
                            }
                      }
                      style={{
                        ['--slot-accent' as string]: tamerAccent,
                        ['--slot-deck-primary' as string]:
                          deckTheme?.primary ?? tamerAccent,
                        ['--slot-deck-glow' as string]:
                          deckTheme?.glow ?? `${tamerAccent}55`,
                        ['--slot-deck-border' as string]:
                          deckTheme?.border ?? `${tamerAccent}66`,
                      }}
                    >
                      <div
                        className="randomizer-slot__accent-bar"
                        style={{
                          background: isRolling
                            ? `linear-gradient(90deg, transparent, ${tamerAccent}, transparent)`
                            : (deckTheme?.gradient ?? tamerAccent),
                        }}
                        aria-hidden="true"
                      />

                      {/* Tamer Header & Individual Reroll */}
                      <div className="randomizer-slot__header">
                        <span
                          className="deck-card__tamer-chip"
                          style={{
                            borderColor: `${tamerAccent}66`,
                            backgroundColor: `${tamerAccent}1a`,
                            color: tamerAccent,
                          }}
                        >
                          <span
                            className="deck-card__tamer-dot"
                            style={{ backgroundColor: tamerAccent }}
                          />
                          {tamer}
                        </span>

                        {isRolling ? (
                          <span className="randomizer-slot__shuffling-pill">
                            SHUFFLING
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => triggerRollSingle(tamer)}
                            className="randomizer-slot__reroll-btn"
                            title={`Reroll ${tamer}'s deck`}
                            aria-label={`Reroll ${tamer}'s deck`}
                          >
                            <RefreshCw size={14} />
                            <span>Reroll</span>
                          </button>
                        )}
                      </div>

                      {/* Responsive Body: Card Stage + Info */}
                      <div className="randomizer-slot__content">
                        {/* 3-Card Shuffle / Reveal Stage */}
                        <div className="randomizer-slot__stage">
                          <motion.div
                            className="randomizer-slot__halo"
                            aria-hidden="true"
                            animate={
                              isRolling
                                ? {
                                    scale: [0.82, 1.16, 0.86],
                                    opacity: [0.35, 0.78, 0.35],
                                  }
                                : { scale: 1.06, opacity: 0.85 }
                            }
                            transition={
                              isRolling
                                ? {
                                    duration: 0.45,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }
                                : { duration: 0.4 }
                            }
                            style={{
                              background: deckTheme
                                ? `radial-gradient(circle, ${deckTheme.glow} 0%, ${deckTheme.glowSoft} 50%, transparent 74%)`
                                : `radial-gradient(circle, ${tamerAccent}55 0%, transparent 72%)`,
                            }}
                          />

                          <motion.div
                            className="randomizer-slot__ring"
                            aria-hidden="true"
                            animate={
                              isRolling
                                ? { rotate: 360, scale: [0.88, 1.06, 0.88] }
                                : { rotate: 0, scale: 1 }
                            }
                            transition={
                              isRolling
                                ? {
                                    rotate: {
                                      duration: 0.9,
                                      repeat: Infinity,
                                      ease: 'linear',
                                    },
                                    scale: {
                                      duration: 0.45,
                                      repeat: Infinity,
                                      ease: 'easeInOut',
                                    },
                                  }
                                : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                            }
                            style={{
                              borderColor:
                                deckTheme?.border ?? `${tamerAccent}66`,
                            }}
                          />

                          {isRolling && (
                            <motion.div
                              className="randomizer-slot__scan-beam"
                              aria-hidden="true"
                              animate={{ y: ['-60px', '60px', '-60px'] }}
                              transition={{
                                duration: 0.55,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              style={{
                                background: `linear-gradient(90deg, transparent, ${tamerAccent}, transparent)`,
                              }}
                            />
                          )}

                          {activeDeck && deckTheme && (
                            <motion.div
                              key={
                                isRolling ? 'shuffling' : `locked-${revealKey}`
                              }
                              className="randomizer-slot__cards"
                              initial={
                                isRolling ? false : { scale: 1.08, y: -6 }
                              }
                              animate={{ scale: 1, y: 0 }}
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 22,
                              }}
                            >
                              {activeDeck.cards.map((card, cardIdx) => {
                                const isAce = cardIdx === 1;
                                const isLeft = cardIdx === 0;
                                const isRight = cardIdx === 2;

                                const spreadX = isCompactModal ? 28 : 44;
                                const shuffleOutX = isCompactModal ? 32 : 46;
                                const shuffleInX = isCompactModal ? 10 : 14;

                                const shufflePose = isLeft
                                  ? {
                                      x: [
                                        -shuffleInX,
                                        -shuffleOutX,
                                        -shuffleInX + 4,
                                        -shuffleOutX + 6,
                                        -shuffleInX,
                                      ],
                                      y: [4, -5, 6, -2, 4],
                                      rotateZ: [-8, -18, -4, -15, -8],
                                      scale: 0.9,
                                      zIndex: 1,
                                    }
                                  : isRight
                                    ? {
                                        x: [
                                          shuffleInX,
                                          shuffleOutX,
                                          shuffleInX - 4,
                                          shuffleOutX - 6,
                                          shuffleInX,
                                        ],
                                        y: [4, -5, 6, -2, 4],
                                        rotateZ: [8, 18, 4, 15, 8],
                                        scale: 0.9,
                                        zIndex: 2,
                                      }
                                    : {
                                        x: [0, -4, 4, -2, 0],
                                        y: [0, -8, 3, -6, 0],
                                        rotateZ: [0, -4, 4, -2, 0],
                                        scale: [0.96, 1.04, 0.94, 1.02, 0.96],
                                        zIndex: 3,
                                      };

                                const lockedPose = isLeft
                                  ? {
                                      x: -spreadX,
                                      y: isCompactModal ? 6 : 9,
                                      rotateZ: -13,
                                      scale: 0.92,
                                      zIndex: 1,
                                    }
                                  : isRight
                                    ? {
                                        x: spreadX,
                                        y: isCompactModal ? 6 : 9,
                                        rotateZ: 13,
                                        scale: 0.92,
                                        zIndex: 2,
                                      }
                                    : {
                                        x: 0,
                                        y: isCompactModal ? -4 : -6,
                                        rotateZ: 0,
                                        scale: 1.04,
                                        zIndex: 4,
                                      };

                                return (
                                  <motion.div
                                    key={`${cardIdx}-${isRolling ? 'spin' : card.id}`}
                                    className="randomizer-slot__card-item"
                                    animate={
                                      isRolling ? shufflePose : lockedPose
                                    }
                                    transition={
                                      isRolling
                                        ? {
                                            duration: 0.34,
                                            repeat: Infinity,
                                            ease: 'easeInOut',
                                          }
                                        : {
                                            type: 'spring',
                                            stiffness: 300,
                                            damping: 20,
                                            delay: isAce ? 0 : 0.05,
                                          }
                                    }
                                  >
                                    <DeckCardVisual
                                      card={card}
                                      theme={deckTheme}
                                      isAce={isAce}
                                      isUnfolded={!isRolling}
                                    />
                                  </motion.div>
                                );
                              })}
                            </motion.div>
                          )}
                        </div>

                        {/* Deck Details & CTA */}
                        <div className="randomizer-slot__info">
                          {activeDeck ? (
                            <>
                              <div className="randomizer-slot__colors">
                                {activeDeck.colors.map((color) => {
                                  const token = DIGIMON_COLOR_THEMES[color];
                                  return (
                                    <span
                                      key={color}
                                      className="deck-card__color-tag"
                                      style={{
                                        backgroundColor: token.badgeBg,
                                        color: token.badgeText,
                                        borderColor: token.border,
                                      }}
                                    >
                                      {token.label}
                                    </span>
                                  );
                                })}
                              </div>

                              <h3
                                className={`randomizer-slot__deck-name ${isRolling ? 'randomizer-slot__deck-name--blur' : ''}`}
                              >
                                {activeDeck.name}
                              </h3>
                              <p className="randomizer-slot__deck-subtitle">
                                {activeDeck.subtitle}
                              </p>

                              <a
                                href={activeDeck.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`randomizer-slot__link ${isRolling ? 'randomizer-slot__link--disabled' : ''}`}
                                aria-disabled={isRolling}
                                tabIndex={isRolling ? -1 : 0}
                                onClick={(event) => {
                                  if (isRolling) event.preventDefault();
                                }}
                                style={
                                  !isRolling && deckTheme
                                    ? {
                                        borderColor: deckTheme.border,
                                        backgroundColor: deckTheme.badgeBg,
                                        color: deckTheme.badgeText,
                                      }
                                    : undefined
                                }
                              >
                                <span>Open Decklist</span>
                                <ArrowUpRight size={15} />
                              </a>
                            </>
                          ) : (
                            <p className="randomizer-slot__empty">
                              No decks available
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <footer className="randomizer-modal__footer">
              <button
                type="button"
                onClick={handleClearAndClose}
                className="randomizer-btn randomizer-btn--ghost"
              >
                <RotateCcw size={15} />
                <span>Clear Picks</span>
              </button>

              <div className="randomizer-modal__footer-actions">
                <button
                  type="button"
                  onClick={triggerRollAll}
                  className="randomizer-btn randomizer-btn--primary"
                >
                  <Shuffle
                    size={16}
                    className={isAnyRolling ? 'randomizer-spin-fast' : undefined}
                  />
                  <span>{isAnyRolling ? 'Shuffling...' : 'Reroll All'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="randomizer-btn randomizer-btn--secondary"
                >
                  Done
                </button>
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
