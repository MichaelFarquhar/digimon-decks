export const TAMERS = ['Mike', 'JR', 'Jussy'] as const;

export type TamerName = (typeof TAMERS)[number];

export type TamerFilter = 'All' | TamerName;

export type DigimonColor =
  | 'blue'
  | 'red'
  | 'yellow'
  | 'purple'
  | 'green'
  | 'black'
  | 'white'
  | 'colorless';

export interface DeckCardItem {
  readonly id: string;
  readonly name: string;
  readonly level: string;
  readonly image?: string;
  readonly dp?: string;
  readonly trait?: string;
}

export interface DeckEntry {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly tamer: TamerName;
  /** One or more Digimon TCG colors, or ['colorless'] */
  readonly colors: readonly [DigimonColor, ...DigimonColor[]];
  readonly href: string;
  /** Exactly 3 featured cards: [leftCard, centerAceCard, rightCard] */
  readonly cards: readonly [DeckCardItem, DeckCardItem, DeckCardItem];
}
