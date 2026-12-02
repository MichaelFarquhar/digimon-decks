import type { DigimonColor, TamerName } from '../types/deck';

export interface ColorThemeTokens {
  readonly label: string;
  readonly primary: string;
  readonly secondary: string;
  readonly glow: string;
  readonly glowSoft: string;
  readonly border: string;
  readonly badgeBg: string;
  readonly badgeText: string;
  readonly gradient: string;
  readonly cardBg: string;
}

export const DIGIMON_COLOR_THEMES: Record<DigimonColor, ColorThemeTokens> = {
  blue: {
    label: 'BLUE',
    primary: '#38bdf8',
    secondary: '#0ea5e9',
    glow: 'rgba(56, 189, 248, 0.45)',
    glowSoft: 'rgba(14, 165, 233, 0.16)',
    border: 'rgba(56, 189, 248, 0.45)',
    badgeBg: 'rgba(14, 165, 233, 0.18)',
    badgeText: '#93ddff',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)',
    cardBg: 'linear-gradient(155deg, #0b2948 0%, #07182e 55%, #0c3559 100%)',
  },
  red: {
    label: 'RED',
    primary: '#fb7185',
    secondary: '#f97316',
    glow: 'rgba(249, 115, 22, 0.45)',
    glowSoft: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(251, 113, 133, 0.45)',
    badgeBg: 'rgba(239, 68, 68, 0.18)',
    badgeText: '#fecdd3',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
    cardBg: 'linear-gradient(155deg, #3f1019 0%, #1c0910 55%, #4a1c12 100%)',
  },
  yellow: {
    label: 'YELLOW',
    primary: '#facc15',
    secondary: '#f59e0b',
    glow: 'rgba(250, 204, 21, 0.42)',
    glowSoft: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(250, 204, 21, 0.45)',
    badgeBg: 'rgba(245, 158, 11, 0.18)',
    badgeText: '#fef08a',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #facc15 100%)',
    cardBg: 'linear-gradient(155deg, #3b2d08 0%, #1b1506 55%, #47320a 100%)',
  },
  purple: {
    label: 'PURPLE',
    primary: '#c084fc',
    secondary: '#9333ea',
    glow: 'rgba(192, 132, 252, 0.45)',
    glowSoft: 'rgba(147, 51, 234, 0.18)',
    border: 'rgba(192, 132, 252, 0.45)',
    badgeBg: 'rgba(147, 51, 234, 0.22)',
    badgeText: '#f3e8ff',
    gradient: 'linear-gradient(135deg, #9333ea 0%, #c084fc 100%)',
    cardBg: 'linear-gradient(155deg, #2b1047 0%, #140826 55%, #3a124d 100%)',
  },
  green: {
    label: 'GREEN',
    primary: '#4ade80',
    secondary: '#10b981',
    glow: 'rgba(74, 222, 128, 0.42)',
    glowSoft: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(74, 222, 128, 0.45)',
    badgeBg: 'rgba(16, 185, 129, 0.18)',
    badgeText: '#bbf7d0',
    gradient: 'linear-gradient(135deg, #10b981 0%, #4ade80 100%)',
    cardBg: 'linear-gradient(155deg, #0a3622 0%, #061c14 55%, #0e422b 100%)',
  },
  black: {
    label: 'BLACK',
    primary: '#94a3b8',
    secondary: '#64748b',
    glow: 'rgba(148, 163, 184, 0.4)',
    glowSoft: 'rgba(100, 116, 139, 0.18)',
    border: 'rgba(148, 163, 184, 0.44)',
    badgeBg: 'rgba(100, 116, 139, 0.22)',
    badgeText: '#e2e8f0',
    gradient: 'linear-gradient(135deg, #475569 0%, #cbd5e1 100%)',
    cardBg: 'linear-gradient(155deg, #1e293b 0%, #0f172a 55%, #273549 100%)',
  },
  white: {
    label: 'WHITE',
    primary: '#e2e8f0',
    secondary: '#cbd5e1',
    glow: 'rgba(226, 232, 240, 0.4)',
    glowSoft: 'rgba(226, 232, 240, 0.16)',
    border: 'rgba(226, 232, 240, 0.45)',
    badgeBg: 'rgba(226, 232, 240, 0.16)',
    badgeText: '#f8fafc',
    gradient: 'linear-gradient(135deg, #cbd5e1 0%, #ffffff 100%)',
    cardBg: 'linear-gradient(155deg, #2b3445 0%, #151b26 55%, #374151 100%)',
  },
  colorless: {
    label: 'COLORLESS',
    primary: '#cbd5e1',
    secondary: '#94a3b8',
    glow: 'rgba(203, 213, 225, 0.36)',
    glowSoft: 'rgba(148, 163, 184, 0.14)',
    border: 'rgba(203, 213, 225, 0.36)',
    badgeBg: 'rgba(148, 163, 184, 0.16)',
    badgeText: '#e2e8f0',
    gradient: 'linear-gradient(135deg, #94a3b8 0%, #e2e8f0 50%, #94a3b8 100%)',
    cardBg: 'linear-gradient(155deg, #1e2533 0%, #101520 55%, #262f40 100%)',
  },
};

export function getDeckTheme(
  colors: readonly [DigimonColor, ...DigimonColor[]],
): ColorThemeTokens {
  const primaryTheme = DIGIMON_COLOR_THEMES[colors[0]];

  if (colors.length === 1) {
    return primaryTheme;
  }

  const stops = colors
    .map((color, idx) => {
      const pct = Math.round((idx / (colors.length - 1)) * 100);
      return `${DIGIMON_COLOR_THEMES[color].primary} ${pct}%`;
    })
    .join(', ');

  return {
    ...primaryTheme,
    secondary: DIGIMON_COLOR_THEMES[colors[1]].primary,
    gradient: `linear-gradient(135deg, ${stops})`,
  };
}

export const TAMER_ACCENTS: Record<TamerName, string> = {
  Mike: '#38bdf8',
  JR: '#fb7185',
  Jussy: '#c084fc',
};
