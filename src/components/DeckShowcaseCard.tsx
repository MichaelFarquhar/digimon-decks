import { useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type Transition,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  DIGIMON_COLOR_THEMES,
  TAMER_ACCENTS,
  getDeckTheme,
} from '../styles/theme';
import type { DeckEntry } from '../types/deck';
import { DeckCardVisual } from './DeckCardVisual';

export type StageSize = 'desktop' | 'compact' | 'narrow';

interface DeckShowcaseCardProps {
  readonly deck: DeckEntry;
  readonly index: number;
  readonly isRandomPick: boolean;
  readonly autoUnfoldOnScroll: boolean;
  readonly stageSize: StageSize;
}

interface CardTransformPose {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotateZ: number;
  readonly rotateY: number;
  readonly scale: number;
  readonly zIndex: number;
}

type PoseTriplet = readonly [
  CardTransformPose,
  CardTransformPose,
  CardTransformPose,
];

const FOLDED_POSES: Record<StageSize, PoseTriplet> = {
  desktop: [
    { x: -16, y: 10, z: -28, rotateZ: -6, rotateY: 0, scale: 0.91, zIndex: 1 },
    { x: 0, y: 0, z: 24, rotateZ: 0, rotateY: 0, scale: 0.98, zIndex: 3 },
    { x: 16, y: 10, z: -14, rotateZ: 6, rotateY: 0, scale: 0.91, zIndex: 2 },
  ],
  compact: [
    { x: -14, y: 9, z: -24, rotateZ: -6, rotateY: 0, scale: 0.91, zIndex: 1 },
    { x: 0, y: 0, z: 22, rotateZ: 0, rotateY: 0, scale: 0.98, zIndex: 3 },
    { x: 14, y: 9, z: -12, rotateZ: 6, rotateY: 0, scale: 0.91, zIndex: 2 },
  ],
  narrow: [
    { x: -12, y: 8, z: -20, rotateZ: -5, rotateY: 0, scale: 0.91, zIndex: 1 },
    { x: 0, y: 0, z: 20, rotateZ: 0, rotateY: 0, scale: 0.98, zIndex: 3 },
    { x: 12, y: 8, z: -10, rotateZ: 5, rotateY: 0, scale: 0.91, zIndex: 2 },
  ],
};

const UNFOLDED_POSES: Record<StageSize, PoseTriplet> = {
  desktop: [
    { x: -86, y: 16, z: -18, rotateZ: -14, rotateY: 12, scale: 0.95, zIndex: 2 },
    { x: 0, y: -16, z: 54, rotateZ: 0, rotateY: 0, scale: 1.08, zIndex: 4 },
    { x: 86, y: 16, z: -18, rotateZ: 14, rotateY: -12, scale: 0.95, zIndex: 2 },
  ],
  compact: [
    { x: -70, y: 14, z: -16, rotateZ: -13, rotateY: 10, scale: 0.95, zIndex: 2 },
    { x: 0, y: -14, z: 46, rotateZ: 0, rotateY: 0, scale: 1.06, zIndex: 4 },
    { x: 70, y: 14, z: -16, rotateZ: 13, rotateY: -10, scale: 0.95, zIndex: 2 },
  ],
  narrow: [
    { x: -58, y: 12, z: -14, rotateZ: -12, rotateY: 8, scale: 0.94, zIndex: 2 },
    { x: 0, y: -12, z: 40, rotateZ: 0, rotateY: 0, scale: 1.05, zIndex: 4 },
    { x: 58, y: 12, z: -14, rotateZ: 12, rotateY: -8, scale: 0.94, zIndex: 2 },
  ],
};

const CARD_SPRING: Transition = {
  type: 'spring',
  stiffness: 250,
  damping: 20,
  mass: 0.9,
};

export function DeckShowcaseCard({
  deck,
  index,
  isRandomPick,
  autoUnfoldOnScroll,
  stageSize,
}: DeckShowcaseCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const isInView = useInView(cardRef, {
    once: false,
    amount: 0.45,
    margin: '-10% 0px -10% 0px',
  });

  const isUnfolded = autoUnfoldOnScroll ? isInView : isHovered;

  const theme = getDeckTheme(deck.colors);
  const tamerAccent = TAMER_ACCENTS[deck.tamer];

  // Subtle 3D tilt driven by pointer position within the card (desktop/pointer only)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 220,
    damping: 24,
  });
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 220,
    damping: 24,
  });

  const handlePointerEnter = () => {
    if (autoUnfoldOnScroll) return;
    setIsHovered(true);
  };

  const handlePointerMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (autoUnfoldOnScroll) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = (event.clientX - rect.left) / rect.width - 0.5;
    const yPct = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const foldedPoses = FOLDED_POSES[stageSize];
  const unfoldedPoses = UNFOLDED_POSES[stageSize];

  return (
    <motion.a
      ref={cardRef}
      href={deck.href}
      target="_blank"
      rel="noopener noreferrer"
      layout
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.95 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index, 5) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={handlePointerEnter}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      onFocus={handlePointerEnter}
      onBlur={handlePointerLeave}
      className={`deck-card ${isRandomPick ? 'deck-card--picked' : ''} ${isUnfolded ? 'deck-card--unfolded' : ''}`}
      style={{
        ['--deck-primary' as string]: theme.primary,
        ['--deck-glow' as string]: theme.glow,
        ['--deck-border' as string]: theme.border,
      }}
      aria-label={`Open ${deck.name} deck by ${deck.tamer}`}
    >
      {/* Top cybernetic accent bar (supports multi-color gradients & colorless) */}
      <div
        className="deck-card__accent-line"
        style={{ background: theme.gradient }}
        aria-hidden="true"
      />

      {/* Header metadata row */}
      <div className="deck-card__top-meta">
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
          {deck.tamer}
        </span>

        <div className="deck-card__color-tags">
          {deck.colors.map((color) => {
            const colorToken = DIGIMON_COLOR_THEMES[color];
            return (
              <span
                key={color}
                className="deck-card__color-tag"
                style={{
                  backgroundColor: colorToken.badgeBg,
                  color: colorToken.badgeText,
                  borderColor: colorToken.border,
                }}
              >
                {colorToken.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* 3-Card Fold-to-Fan Animation Stage */}
      <motion.div
        className="deck-stage"
        style={
          autoUnfoldOnScroll
            ? { transformStyle: 'preserve-3d' }
            : {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: 'preserve-3d',
              }
        }
      >
        {/* Expanding Digivolution ring glow behind the cards */}
        <motion.div
          className="deck-stage__halo"
          aria-hidden="true"
          animate={
            isUnfolded
              ? { scale: 1.18, opacity: 0.9 }
              : { scale: 0.72, opacity: 0.28 }
          }
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: `radial-gradient(circle, ${theme.glow} 0%, ${theme.glowSoft} 45%, transparent 72%)`,
          }}
        />

        <motion.div
          className="deck-stage__ring"
          aria-hidden="true"
          animate={
            isUnfolded
              ? { scale: 1.05, opacity: 0.65, rotate: 90 }
              : { scale: 0.78, opacity: 0.14, rotate: 0 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ borderColor: theme.border }}
        />

        {/* The 3 Digimon cards */}
        <div className="deck-stage__cards">
          {deck.cards.map((card, cardIdx) => {
            const pose = isUnfolded
              ? unfoldedPoses[cardIdx]
              : foldedPoses[cardIdx];
            const isAce = cardIdx === 1;

            return (
              <motion.div
                key={card.id}
                className="deck-stage__card-slot"
                initial={false}
                animate={{
                  x: pose.x,
                  y: pose.y,
                  z: pose.z,
                  rotateZ: pose.rotateZ,
                  rotateY: pose.rotateY,
                  scale: pose.scale,
                  zIndex: pose.zIndex,
                }}
                transition={{
                  ...CARD_SPRING,
                  delay: isUnfolded ? (isAce ? 0 : 0.045) : 0,
                }}
              >
                <DeckCardVisual
                  card={card}
                  theme={theme}
                  isAce={isAce}
                  isUnfolded={isUnfolded}
                />
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Deck title & external link CTA */}
      <div className="deck-card__footer">
        <div className="deck-card__heading-row">
          <div>
            <h2 className="deck-card__title">{deck.name}</h2>
            <p className="deck-card__subtitle">{deck.subtitle}</p>
          </div>
          <motion.span
            className="deck-card__cta-icon"
            animate={
              isUnfolded
                ? { x: 2, y: -2, scale: 1.08 }
                : { x: 0, y: 0, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            style={{
              borderColor: isUnfolded ? theme.border : 'rgba(255, 255, 255, 0.18)',
              color: isUnfolded ? theme.primary : '#cbd5e1',
            }}
          >
            <ArrowUpRight size={18} />
          </motion.span>
        </div>
      </div>
    </motion.a>
  );
}
