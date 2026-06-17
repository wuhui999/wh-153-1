import { Table, QuarterChallenge, ChallengeType } from '../types';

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

const CHALLENGE_TEMPLATES: {
  type: ChallengeType;
  getDescription: (target: number) => string;
  getTarget: (reputation: number, basePrice: number) => number;
  getReward: (target: number) => { money?: number; reputation?: number };
  getPenalty: () => { money?: number; reputation?: number };
}[] = [
  {
    type: 'revenue',
    getDescription: (t) => `本季度累计收入达到 ¥${t.toLocaleString()}`,
    getTarget: (rep, price) => {
      const estCustomers = GAME_CONFIG.BASE_CUSTOMERS_BASE + rep * GAME_CONFIG.CUSTOMERS_PER_REPUTATION;
      const priceFactor = 1 - ((price - GAME_CONFIG.BASE_PRICE) / GAME_CONFIG.PRICE_STEP) * 0.1;
      const estIncome = estCustomers * Math.max(0.3, priceFactor) * price * GAME_CONFIG.QUARTER_LENGTH * 0.6;
      return Math.round(estIncome / 500) * 500;
    },
    getReward: (t) => ({ money: Math.round(t * 0.15) }),
    getPenalty: () => ({ reputation: 3 }),
  },
  {
    type: 'avgReputation',
    getDescription: (t) => `季度平均口碑不低于 ${t}`,
    getTarget: (rep) => Math.max(40, Math.min(90, Math.round((rep - 5) / 5) * 5)),
    getReward: () => ({ reputation: 5, money: 500 }),
    getPenalty: () => ({ reputation: 3 }),
  },
  {
    type: 'maxWear',
    getDescription: (t) => `季度结束时平均磨损不超过 ${t}%`,
    getTarget: () => [40, 50, 60][Math.floor(Math.random() * 3)],
    getReward: () => ({ reputation: 4, money: 800 }),
    getPenalty: () => ({ reputation: 2 }),
  },
  {
    type: 'customers',
    getDescription: (t) => `本季度累计客流达到 ${t} 人`,
    getTarget: (rep, price) => {
      const estCustomers = GAME_CONFIG.BASE_CUSTOMERS_BASE + rep * GAME_CONFIG.CUSTOMERS_PER_REPUTATION;
      const priceFactor = 1 - ((price - GAME_CONFIG.BASE_PRICE) / GAME_CONFIG.PRICE_STEP) * 0.1;
      const estTotal = estCustomers * Math.max(0.3, priceFactor) * GAME_CONFIG.QUARTER_LENGTH * 0.65;
      return Math.round(estTotal / 10) * 10;
    },
    getReward: (t) => ({ money: Math.round(t * 2) }),
    getPenalty: () => ({ reputation: 2 }),
  },
  {
    type: 'noBroken',
    getDescription: () => `季度内无台面报废（磨损<90%）`,
    getTarget: () => 0,
    getReward: () => ({ money: 1000, reputation: 3 }),
    getPenalty: () => ({ reputation: 4 }),
  },
];

export function generateQuarterChallenges(
  reputation: number,
  basePrice: number
): QuarterChallenge[] {
  const shuffled = [...CHALLENGE_TEMPLATES].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 2);

  return picked.map((tmpl, idx) => {
    const target = tmpl.getTarget(reputation, basePrice);
    return {
      id: `q-challenge-${Date.now()}-${idx}`,
      type: tmpl.type,
      description: tmpl.getDescription(target),
      target,
      reward: tmpl.getReward(target),
      penalty: tmpl.getPenalty(),
      completed: false,
      evaluated: false,
    };
  });
}

export function getChallengeProgress(
  challenge: QuarterChallenge,
  quarterHistory: { income: number; reputation: number; customers: number; avgWear: number; maxWear: number; hasBrokenTable: boolean }[],
  currentReputation: number,
  currentTables: Table[],
): { current: number; target: number; display: string; isOnTrack: boolean } {
  const quarterIncome = quarterHistory.reduce((s, h) => s + h.income, 0);
  const quarterCustomers = quarterHistory.reduce((s, h) => s + h.customers, 0);
  const roundsPlayed = quarterHistory.length;
  const avgReputation = roundsPlayed > 0
    ? quarterHistory.reduce((s, h) => s + h.reputation, 0) / roundsPlayed
    : currentReputation;
  const avgWear = currentTables.reduce((s, t) => s + t.wear, 0) / currentTables.length;
  const hadBroken = quarterHistory.some((h) => h.hasBrokenTable);
  const currentlyBroken = currentTables.some((t) => t.wear >= GAME_CONFIG.WEAR_BROKEN_THRESHOLD);
  const hasBroken = hadBroken || currentlyBroken;

  let current = 0;
  let target = 1;
  let display = '';
  let isOnTrack = true;

  switch (challenge.type) {
    case 'revenue':
      current = quarterIncome;
      target = challenge.target;
      display = `¥${quarterIncome.toLocaleString()} / ¥${challenge.target.toLocaleString()}`;
      isOnTrack = roundsPlayed === 0 || quarterIncome / roundsPlayed * GAME_CONFIG.QUARTER_LENGTH >= challenge.target * 0.8;
      break;
    case 'avgReputation':
      current = Math.round(avgReputation * 10) / 10;
      target = challenge.target;
      display = `${avgReputation.toFixed(1)} / ${challenge.target}`;
      isOnTrack = avgReputation >= challenge.target * 0.95;
      break;
    case 'maxWear':
      current = Math.round(avgWear);
      target = challenge.target;
      display = `${avgWear.toFixed(0)}% / ≤${challenge.target}%`;
      isOnTrack = avgWear <= challenge.target + 10;
      break;
    case 'customers':
      current = quarterCustomers;
      target = challenge.target;
      display = `${quarterCustomers} / ${challenge.target} 人`;
      isOnTrack = roundsPlayed === 0 || quarterCustomers / roundsPlayed * GAME_CONFIG.QUARTER_LENGTH >= challenge.target * 0.8;
      break;
    case 'noBroken':
      current = hasBroken ? 0 : 1;
      target = 1;
      display = hasBroken ? '已有台面报废 ✗' : '无台面报废 ✓';
      isOnTrack = !hasBroken;
      break;
  }

  return { current, target, display, isOnTrack };
}

export function evaluateChallenge(
  challenge: QuarterChallenge,
  quarterHistory: { income: number; reputation: number; customers: number; avgWear: number; maxWear: number; hasBrokenTable: boolean }[],
  currentReputation: number,
  currentTables: Table[],
): { completed: boolean; rewardMoney: number; rewardReputation: number; penaltyMoney: number; penaltyReputation: number } {
  const quarterIncome = quarterHistory.reduce((s, h) => s + h.income, 0);
  const quarterCustomers = quarterHistory.reduce((s, h) => s + h.customers, 0);
  const roundsPlayed = quarterHistory.length;
  const avgReputation = roundsPlayed > 0
    ? quarterHistory.reduce((s, h) => s + h.reputation, 0) / roundsPlayed
    : currentReputation;
  const avgWear = currentTables.reduce((s, t) => s + t.wear, 0) / currentTables.length;
  const hadBroken = quarterHistory.some((h) => h.hasBrokenTable);
  const currentlyBroken = currentTables.some((t) => t.wear >= GAME_CONFIG.WEAR_BROKEN_THRESHOLD);
  const hasBroken = hadBroken || currentlyBroken;

  let completed = false;
  switch (challenge.type) {
    case 'revenue':
      completed = quarterIncome >= challenge.target;
      break;
    case 'avgReputation':
      completed = avgReputation >= challenge.target;
      break;
    case 'maxWear':
      completed = avgWear <= challenge.target;
      break;
    case 'customers':
      completed = quarterCustomers >= challenge.target;
      break;
    case 'noBroken':
      completed = !hasBroken;
      break;
  }

  return {
    completed,
    rewardMoney: completed ? (challenge.reward.money || 0) : 0,
    rewardReputation: completed ? (challenge.reward.reputation || 0) : 0,
    penaltyMoney: completed ? 0 : (challenge.penalty.money || 0),
    penaltyReputation: completed ? 0 : (challenge.penalty.reputation || 0),
  };
}
