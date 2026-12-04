import { motion } from 'framer-motion';
import { Dices, Layers } from 'lucide-react';
import { TAMER_ACCENTS } from '../styles/theme';
import { TAMERS, type TamerFilter } from '../types/deck';

interface HeaderProps {
  readonly activeTamer: TamerFilter;
  readonly onSelectTamer: (tamer: TamerFilter) => void;
  readonly deckCounts: Record<TamerFilter, number>;
  readonly onOpenRandomizer: () => void;
  readonly hasRandomPicks: boolean;
}

const FILTER_OPTIONS: readonly TamerFilter[] = ['All', ...TAMERS];

export function Header({
  activeTamer,
  onSelectTamer,
  deckCounts,
  onOpenRandomizer,
  hasRandomPicks,
}: HeaderProps) {
  return (
    <header className="vault-header">
      <div className="vault-header__inner">
        <div className="vault-brand">
          <div className="vault-brand__emblem" aria-hidden="true">
            <Layers size={20} strokeWidth={2.2} />
          </div>
          <h1 className="vault-brand__title">
            Muck Farth <span>Decks</span>
          </h1>
        </div>

        <nav className="tamer-filter" aria-label="Filter decks by tamer">
          <span className="tamer-filter__label">TAMER</span>
          <div className="tamer-filter__pills" role="tablist">
            {FILTER_OPTIONS.map((tamer) => {
              const isActive = activeTamer === tamer;
              const accent = tamer === 'All' ? '#38bdf8' : TAMER_ACCENTS[tamer];
              return (
                <button
                  key={tamer}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTamer(tamer)}
                  className={`tamer-pill ${isActive ? 'tamer-pill--active' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-tamer-pill"
                      className="tamer-pill__bg"
                      style={{
                        boxShadow: `0 0 22px ${accent}44, inset 0 0 0 1px ${accent}99`,
                      }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span
                    className="tamer-pill__dot"
                    style={{ backgroundColor: accent }}
                  />
                  <span className="tamer-pill__text">{tamer}</span>
                  <span className="tamer-pill__count">{deckCounts[tamer]}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <motion.button
          type="button"
          onClick={onOpenRandomizer}
          className={`header-randomize-btn ${hasRandomPicks ? 'header-randomize-btn--active' : ''}`}
          aria-label="Randomize decks for all 3 players"
          title="Randomize decks"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        >
          <Dices size={20} strokeWidth={2.1} />
          {hasRandomPicks && (
            <span className="header-randomize-btn__dot" aria-hidden="true" />
          )}
        </motion.button>
      </div>
    </header>
  );
}
