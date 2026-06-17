import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameState, GameEvent, HistoryRecord, QuarterChallenge } from '../types';
import {
  GAME_CONFIG,
  createInitialTables,
  calculateCustomers,
  calculateIncome,
  calculateRoundWear,
  generateQuarterChallenges,
  evaluateChallenge,
} from '../utils/gameLogic';
import { getRandomEvents } from '../data/events';

const createInitialState = () => ({
  round: GAME_CONFIG.INITIAL_ROUND,
  quarter: GAME_CONFIG.INITIAL_QUARTER,
  money: GAME_CONFIG.INITIAL_MONEY,
  reputation: GAME_CONFIG.INITIAL_REPUTATION,
  actionPoints: GAME_CONFIG.ACTION_POINTS_PER_TURN,
  basePrice: GAME_CONFIG.BASE_PRICE,
  tables: createInitialTables(),
  history: [] as HistoryRecord[],
  currentEvents: [] as GameEvent[],
  quarterStartRound: 1,
  tournamentThisRound: false,
  pendingSettlement: false,
  priceAdjusted: 0,
  selectedAction: null as string | null,
  selectedTableId: null as number | null,
  quarterChallenges: generateQuarterChallenges(GAME_CONFIG.INITIAL_REPUTATION, GAME_CONFIG.BASE_PRICE) as QuarterChallenge[],
});

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      waxTable: (tableId: number) => {
        const state = get();
        if (state.actionPoints < GAME_CONFIG.WAX_AP_COST) return false;
        if (state.money < GAME_CONFIG.WAX_COST) return false;

        set((s) => ({
          money: s.money - GAME_CONFIG.WAX_COST,
          actionPoints: s.actionPoints - GAME_CONFIG.WAX_AP_COST,
          tables: s.tables.map((t) =>
            t.id === tableId ? { ...t, wear: Math.max(0, t.wear - GAME_CONFIG.WAX_EFFECT) } : t
          ),
          selectedAction: null,
          selectedTableId: null,
        }));
        return true;
      },

      replaceTable: (tableId: number) => {
        const state = get();
        if (state.actionPoints < GAME_CONFIG.REPLACE_AP_COST) return false;
        if (state.money < GAME_CONFIG.REPLACE_COST) return false;

        set((s) => ({
          money: s.money - GAME_CONFIG.REPLACE_COST,
          actionPoints: s.actionPoints - GAME_CONFIG.REPLACE_AP_COST,
          tables: s.tables.map((t) =>
            t.id === tableId ? { ...t, wear: 0, quality: Math.min(3, t.quality + 1) } : t
          ),
          selectedAction: null,
          selectedTableId: null,
        }));
        return true;
      },

      hostTournament: () => {
        const state = get();
        if (state.actionPoints < GAME_CONFIG.TOURNAMENT_AP_COST) return false;
        if (state.money < GAME_CONFIG.TOURNAMENT_COST) return false;

        set((s) => ({
          money: s.money - GAME_CONFIG.TOURNAMENT_COST,
          actionPoints: s.actionPoints - GAME_CONFIG.TOURNAMENT_AP_COST,
          tournamentThisRound: true,
          reputation: Math.min(100, s.reputation + GAME_CONFIG.TOURNAMENT_REPUTATION_BONUS),
          tables: s.tables.map((t) => ({
            ...t,
            wear: Math.min(100, t.wear + GAME_CONFIG.TOURNAMENT_WEAR_BONUS),
          })),
        }));
        return true;
      },

      adjustPrice: (delta: number) => {
        const state = get();
        if (state.actionPoints < GAME_CONFIG.ADJUST_PRICE_AP_COST) return false;
        const newPrice = state.basePrice + delta;
        if (newPrice < 20 || newPrice > 150) return false;

        set((s) => ({
          basePrice: newPrice,
          actionPoints: s.actionPoints - GAME_CONFIG.ADJUST_PRICE_AP_COST,
          priceAdjusted: s.priceAdjusted + delta,
        }));
        return true;
      },

      endTurn: () => {
        const state = get();

        const newTables = calculateRoundWear(state.tables);

        const customers = calculateCustomers(state.reputation, state.basePrice);
        const multiplier = state.tournamentThisRound ? GAME_CONFIG.TOURNAMENT_INCOME_MULTIPLIER : 1;
        const income = calculateIncome(customers, state.basePrice, newTables, multiplier);

        let reputationChange = 0;
        const avgWear = newTables.reduce((sum, t) => sum + t.wear, 0) / newTables.length;
        const maxWear = Math.max(...newTables.map((t) => t.wear));
        const hasBrokenTable = newTables.some((t) => t.wear >= GAME_CONFIG.WEAR_BROKEN_THRESHOLD);
        if (avgWear > GAME_CONFIG.WEAR_WARN_THRESHOLD) {
          reputationChange -= GAME_CONFIG.WEAR_WARN_REPUTATION_LOSS;
        }
        const brokenTables = newTables.filter((t) => t.wear >= GAME_CONFIG.WEAR_BROKEN_THRESHOLD).length;
        reputationChange -= brokenTables;

        const events = getRandomEvents(Math.random() > 0.5 ? 2 : 1);

        const record: HistoryRecord = {
          round: state.round,
          money: state.money + income,
          reputation: Math.max(0, Math.min(100, state.reputation + reputationChange)),
          avgWear,
          maxWear,
          hasBrokenTable,
          income,
          customers,
        };

        const newRound = state.round + 1;
        const isQuarterEnd = (newRound - 1) % GAME_CONFIG.QUARTER_LENGTH === 0;

        let challengeBonusMoney = 0;
        let challengeBonusReputation = 0;
        let updatedChallenges = state.quarterChallenges;

        if (isQuarterEnd) {
          const quarterHistory = state.history.filter(
            (h) => h.round >= state.quarterStartRound && h.round < newRound
          );
          const evaluated = state.quarterChallenges.map((ch) => {
            const result = evaluateChallenge(ch, quarterHistory, state.reputation + reputationChange, newTables);
            if (result.completed) {
              challengeBonusMoney += result.rewardMoney;
              challengeBonusReputation += result.rewardReputation;
            } else {
              challengeBonusReputation -= result.penaltyReputation;
              challengeBonusMoney -= result.penaltyMoney;
            }
            return { ...ch, completed: result.completed, evaluated: true };
          });
          updatedChallenges = evaluated;
        }

        set((s) => ({
          round: newRound,
          quarter: isQuarterEnd ? s.quarter + 1 : s.quarter,
          money: s.money + income + challengeBonusMoney,
          reputation: Math.max(0, Math.min(100, s.reputation + reputationChange + challengeBonusReputation)),
          actionPoints: GAME_CONFIG.ACTION_POINTS_PER_TURN,
          tables: newTables,
          history: [...s.history, record],
          currentEvents: events,
          tournamentThisRound: false,
          pendingSettlement: isQuarterEnd,
          priceAdjusted: 0,
          quarterChallenges: updatedChallenges,
        }));
      },

      resolveEvent: (eventId: string, choiceIndex: number) => {
        set((s) => {
          const event = s.currentEvents.find((e) => e.id === eventId);
          if (!event || !event.choices || !event.choices[choiceIndex]) return s;

          const choice = event.choices[choiceIndex];
          const effect = choice.effect;

          let newMoney = s.money;
          let newReputation = s.reputation;
          let newTables = s.tables;

          if (effect.money) newMoney += effect.money;
          if (effect.reputation) newReputation = Math.max(0, Math.min(100, newReputation + effect.reputation));
          if (effect.wearAll) {
            newTables = s.tables.map((t) => ({
              ...t,
              wear: Math.max(0, Math.min(100, t.wear + effect.wearAll)),
            }));
          }

          return {
            money: newMoney,
            reputation: newReputation,
            tables: newTables,
            currentEvents: s.currentEvents.filter((e) => e.id !== eventId),
          };
        });
      },

      saveGame: () => {
        // handled by persist middleware
      },

      loadGame: () => {
        return true;
      },

      resetGame: () => {
        set(createInitialState());
      },

      clearSettlement: () => {
        set((s) => ({
          pendingSettlement: false,
          quarterStartRound: s.round,
          quarterChallenges: generateQuarterChallenges(s.reputation, s.basePrice),
        }));
      },
    }),
    {
      name: 'shuffleboard-save',
      version: 3,
      migrate: (persisted: any, version: number) => {
        if (version < 2) {
          persisted.quarterChallenges = generateQuarterChallenges(
            persisted.reputation ?? GAME_CONFIG.INITIAL_REPUTATION,
            persisted.basePrice ?? GAME_CONFIG.BASE_PRICE
          );
        }
        if (version < 3) {
          if (persisted.history && Array.isArray(persisted.history)) {
            persisted.history = persisted.history.map((h: any) => ({
              ...h,
              maxWear: h.avgWear ?? 50,
              hasBrokenTable: (h.avgWear ?? 0) >= GAME_CONFIG.WEAR_BROKEN_THRESHOLD,
            }));
          }
        }
        return persisted;
      },
    }
  )
);
