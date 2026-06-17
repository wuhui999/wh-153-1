export interface Table {
  id: number;
  name: string;
  wear: number;
  quality: number;
}

export interface HistoryRecord {
  round: number;
  money: number;
  reputation: number;
  avgWear: number;
  maxWear: number;
  hasBrokenTable: boolean;
  income: number;
  customers: number;
}

export type EventType = 'positive' | 'negative' | 'neutral';

export interface EventChoice {
  label: string;
  description?: string;
  effect: {
    money?: number;
    reputation?: number;
    wearAll?: number;
  };
}

export interface GameEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  choices?: EventChoice[];
}

export type ActionType = 'wax' | 'replace' | 'tournament' | 'adjustPrice';

export type ChallengeType = 'revenue' | 'avgReputation' | 'maxWear' | 'customers' | 'noBroken';

export interface QuarterChallenge {
  id: string;
  type: ChallengeType;
  description: string;
  target: number;
  reward: { money?: number; reputation?: number };
  penalty: { money?: number; reputation?: number };
  completed: boolean;
  evaluated: boolean;
}

export interface GameState {
  round: number;
  quarter: number;
  money: number;
  reputation: number;
  actionPoints: number;
  basePrice: number;
  tables: Table[];
  history: HistoryRecord[];
  currentEvents: GameEvent[];
  quarterStartRound: number;
  tournamentThisRound: boolean;
  pendingSettlement: boolean;
  priceAdjusted: number;
  quarterChallenges: QuarterChallenge[];

  selectedAction: string | null;
  selectedTableId: number | null;

  waxTable: (tableId: number) => boolean;
  replaceTable: (tableId: number) => boolean;
  hostTournament: () => boolean;
  adjustPrice: (delta: number) => boolean;
  endTurn: () => void;
  resolveEvent: (eventId: string, choiceIndex: number) => void;
  loadGame: () => boolean;
  saveGame: () => void;
  resetGame: () => void;
  clearSettlement: () => void;
}
