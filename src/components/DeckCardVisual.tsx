import { motion } from 'framer-motion';
import type { ColorThemeTokens } from '../styles/theme';
import type { DeckCardItem } from '../types/deck';

interface DeckCardVisualProps {
  readonly card: DeckCardItem;
  readonly theme: ColorThemeTokens;
  readonly isAce: boolean;
  readonly isUnfolded: boolean;
}

export function DeckCardVisual({
  card,
  theme,
  isAce,
  isUnfolded,
}: DeckCardVisualProps) {
  return (
    <div
      className={`tcg-card ${isAce ? 'tcg-card--ace' : ''}`}
      style={{
        boxShadow: isUnfolded
          ? isAce
            ? `0 22px 44px rgba(0, 0, 0, 0.72), 0 0 28px ${theme.glow}`
            : `0 16px 32px rgba(0, 0, 0, 0.65), 0 0 14px ${theme.glowSoft}`
          : '0 10px 24px rgba(0, 0, 0, 0.65)',
        borderColor: isUnfolded ? theme.border : 'rgba(255, 255, 255, 0.16)',
      }}
    >
      {card.image ? (
        <img
          src={card.image}
          alt={`${card.name} (${card.id})`}
          className="tcg-card__image"
          draggable={false}
          loading="eager"
        />
      ) : (
        <div
          className="tcg-card__placeholder"
          style={{ background: theme.cardBg }}
        >
          <div className="tcg-card__ph-header">
            <span
              className="tcg-card__ph-level"
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeText,
                borderColor: theme.border,
              }}
            >
              {card.level}
            </span>
            {card.dp && <span className="tcg-card__ph-dp">{card.dp} DP</span>}
          </div>

          <div className="tcg-card__ph-crest" aria-hidden="true">
            <svg viewBox="0 0 80 80" fill="none" className="tcg-card__ph-svg">
              <polygon
                points="40,6 70,23 70,57 40,74 10,57 10,23"
                stroke={theme.primary}
                strokeWidth="2"
                strokeOpacity="0.65"
                fill={`${theme.primary}14`}
              />
              <polygon
                points="40,18 59,29 59,51 40,62 21,51 21,29"
                stroke={theme.secondary}
                strokeWidth="1.5"
                strokeOpacity="0.8"
                fill="none"
              />
              <circle cx="40" cy="40" r="7" fill={theme.primary} fillOpacity="0.85" />
            </svg>
          </div>

          <div className="tcg-card__ph-footer">
            <span className="tcg-card__ph-id">{card.id}</span>
            <span className="tcg-card__ph-name">{card.name}</span>
            {card.trait && (
              <span className="tcg-card__ph-trait">{card.trait}</span>
            )}
          </div>
        </div>
      )}

      {/* Holographic diagonal foil sweep when cards unfold */}
      <motion.div
        className="tcg-card__holo"
        aria-hidden="true"
        initial={false}
        animate={
          isUnfolded
            ? { x: ['-135%', '145%'], opacity: [0, 0.72, 0] }
            : { x: '-135%', opacity: 0 }
        }
        transition={{
          duration: 0.78,
          delay: isAce ? 0.08 : 0.16,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </div>
  );
}
