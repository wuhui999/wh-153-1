import { Table } from '../types';

export const GAME_CONFIG = {
  INITIAL_MONEY: 10000,
  INITIAL_REPUTATION: 70,
  INITIAL_ROUND: 1,
  INITIAL_QUARTER: 1,
  ACTION_POINTS_PER_TURN: 2,
  BASE_PRICE: 50,
  TABLE_COUNT: 4,
  QUARTER_LENGTH: 10,
  WAX_COST: 200,
  WAX_EFFECT: 30,
  WAX_AP_COST: 1,
  REPLACE_COST: 3000,
  REPLACE_AP_COST: 2,
  TOURNAMENT_COST: 1500,
  TOURNAMENT_INCOME_MULTIPLIER: 2,
  TOURNAMENT_WEAR_BONUS: 15,
  TOURNAMENT_REPUTATION_BONUS: 5,
  TOURNAMENT_AP_COST: 1,
  ADJUST_PRICE_AP_COST: 1,
  PRICE_STEP: 10,
  NATURAL_WEAR_MIN: 3,
  NATURAL_WEAR_MAX: 8,
  WEAR_WARN_THRESHOLD: 70,
  WEAR_BROKEN_THRESHOLD: 90,
  WEAR_WARN_REPUTATION_LOSS: 2,
  BASE_CUSTOMERS_BASE: 10,
  CUSTOMERS_PER_REPUTATION: 0.5,
};

export function createInitialTables(): Table[] {
  const tables: Table[] = [];
  for (let i = 1; i <= GAME_CONFIG.TABLE_COUNT; i++) {
    tables.push({
      id: i,
      name: `${i}号台`,
      wear: Math.floor(Math.random() * 11) + 10,
      quality: 1,
    });
  }
  return tables;
}

export function getWearColor(wear: number): string {
  if (wear < 40) return '#43A047';
  if (wear < 70) return '#FB8C00';
  return '#E53935';
}

export function getWearLabel(wear: number): string {
  if (wear < 30) return '状态良好';
  if (wear < 50) return '轻度磨损';
  if (wear < 70) return '需要打蜡';
  if (wear < 90) return '严重磨损';
  return '无法使用';
}

export function calculateCustomers(reputation: number, basePrice: number): number {
  const base = GAME_CONFIG.BASE_CUSTOMERS_BASE + reputation * GAME_CONFIG.CUSTOMERS_PER_REPUTATION;
  const priceDiff = (basePrice - GAME_CONFIG.BASE_PRICE) / GAME_CONFIG.PRICE_STEP;
  const priceFactor = 1 - priceDiff * 0.1;
  return Math.max(0, Math.floor(base * Math.max(0.3, priceFactor)));
}

export function calculateIncome(
  customers: number,
  basePrice: number,
  tables: Table[],
  tournamentMultiplier: number = 1
): number {
  const usableTables = tables.filter((t) => t.wear < GAME_CONFIG.WEAR_BROKEN_THRESHOLD).length;
  const tableRatio = usableTables / tables.length;
  const avgQuality = tables.reduce((sum, t) => sum + t.quality, 0) / tables.length;
  const qualityBonus = 1 + (avgQuality - 1) * 0.15;
  return Math.floor(customers * basePrice * tableRatio * qualityBonus * tournamentMultiplier);
}

export function calculateRoundWear(tables: Table[]): Table[] {
  const range = GAME_CONFIG.NATURAL_WEAR_MAX - GAME_CONFIG.NATURAL_WEAR_MIN + 1;
  return tables.map((t) => {
    const addWear = Math.floor(Math.random() * range) + GAME_CONFIG.NATURAL_WEAR_MIN;
    return {
      ...t,
      wear: Math.min(100, t.wear + addWear),
    };
  });
}

export function getSettlementGrade(
  moneyGrowth: number,
  finalReputation: number,
  avgWear: number
): { grade: string; color: string } {
  let score = 0;
  if (moneyGrowth > 5000) score += 30;
  else if (moneyGrowth > 2000) score += 20;
  else if (moneyGrowth > 0) score += 10;
  if (finalReputation >= 85) score += 30;
  else if (finalReputation >= 70) score += 20;
  else if (finalReputation >= 50) score += 10;
  if (avgWear < 30) score += 40;
  else if (avgWear < 50) score += 25;
  else if (avgWear < 70) score += 10;
  if (score >= 85) return { grade: 'S', color: '#FFB300' };
  if (score >= 70) return { grade: 'A', color: '#43A047' };
  if (score >= 55) return { grade: 'B', color: '#1E88E5' };
  if (score >= 40) return { grade: 'C', color: '#FB8C00' };
  return { grade: 'D', color: '#E53935' };
}
