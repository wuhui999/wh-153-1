import { useGameStore } from '../store/gameStore';
import { GAME_CONFIG } from '../utils/gameLogic';
import { TableCard } from '../components/TableCard';
import { StatCard } from '../components/StatCard';
import { Zap, Droplets, RefreshCw, Trophy, DollarSign, ArrowUp, ArrowDown, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Action() {
  const navigate = useNavigate();
  const {
    money,
    reputation,
    actionPoints,
    basePrice,
    tables,
    selectedAction,
    selectedTableId,
    tournamentThisRound,
    priceAdjusted,
    waxTable,
    replaceTable,
    hostTournament,
    adjustPrice,
    endTurn,
  } = useGameStore();

  const handleSelectAction = (action: string) => {
    if (action === 'tournament' || action === 'endTurn') {
      if (action === 'tournament') {
        hostTournament();
      } else {
        endTurn();
        if (useGameStore.getState().pendingSettlement) {
          navigate('/settlement');
        }
      }
      return;
    }
    if (action === 'adjustPriceUp') {
      adjustPrice(GAME_CONFIG.PRICE_STEP);
      return;
    }
    if (action === 'adjustPriceDown') {
      adjustPrice(-GAME_CONFIG.PRICE_STEP);
      return;
    }
    useGameStore.setState((s) => ({
      selectedAction: s.selectedAction === action ? null : action,
      selectedTableId: null,
    }));
  };

  const handleSelectTable = (tableId: number) => {
    if (!selectedAction) return;
    if (selectedAction === 'wax') {
      waxTable(tableId);
    } else if (selectedAction === 'replace') {
      replaceTable(tableId);
    }
  };

  const avgWear = tables.reduce((sum, t) => sum + t.wear, 0) / tables.length;
  const wearColorKey = avgWear < 40 ? 'green' : avgWear < 70 ? 'orange' : 'red';

  const actions = [
    {
      id: 'wax',
      icon: <Droplets className="w-5 h-5" />,
      label: '打蜡',
      desc: `降低磨损 ${GAME_CONFIG.WAX_EFFECT}%`,
      cost: `¥${GAME_CONFIG.WAX_COST} · ${GAME_CONFIG.WAX_AP_COST}AP`,
      disabled: actionPoints < GAME_CONFIG.WAX_AP_COST || money < GAME_CONFIG.WAX_COST,
      color: 'blue',
    },
    {
      id: 'replace',
      icon: <RefreshCw className="w-5 h-5" />,
      label: '换台升级',
      desc: '磨损归零，品质+1',
      cost: `¥${GAME_CONFIG.REPLACE_COST.toLocaleString()} · ${GAME_CONFIG.REPLACE_AP_COST}AP`,
      disabled: actionPoints < GAME_CONFIG.REPLACE_AP_COST || money < GAME_CONFIG.REPLACE_COST,
      color: 'green',
    },
    {
      id: 'tournament',
      icon: <Trophy className="w-5 h-5" />,
      label: '举办赛事',
      desc: `收入×2，口碑+${GAME_CONFIG.TOURNAMENT_REPUTATION_BONUS}，磨损+${GAME_CONFIG.TOURNAMENT_WEAR_BONUS}%`,
      cost: `¥${GAME_CONFIG.TOURNAMENT_COST.toLocaleString()} · ${GAME_CONFIG.TOURNAMENT_AP_COST}AP`,
      disabled: actionPoints < GAME_CONFIG.TOURNAMENT_AP_COST || money < GAME_CONFIG.TOURNAMENT_COST || tournamentThisRound,
      color: 'gold',
    },
  ];

  const buttonColors: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
    green: 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
    gold: 'from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700',
    wood: 'from-wood-700 to-wood-800 hover:from-wood-800 hover:to-wood-900',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={<Zap className="w-5 h-5" />} label="行动点" value={`${actionPoints}/${GAME_CONFIG.ACTION_POINTS_PER_TURN}`} color="green" />
        <StatCard icon={<DollarSign className="w-5 h-5" />} label="资金" value={`¥${money.toLocaleString()}`} color="gold" />
        <StatCard icon="⭐" label="口碑" value={reputation.toFixed(0)} subtext="/ 100" color="blue" />
        <StatCard
          icon="📉"
          label="平均磨损"
          value={`${avgWear.toFixed(0)}%`}
          color={wearColorKey as 'green' | 'orange' | 'red'}
        />
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-card">
        <h2 className="font-display text-xl font-bold text-wood-900 mb-4">操作面板</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleSelectAction(action.id)}
              disabled={action.disabled}
              className={`
                p-4 rounded-xl border-2 text-left transition-all
                ${selectedAction === action.id
                  ? 'border-felt-500 bg-felt-50 ring-2 ring-felt-300'
                  : action.disabled
                  ? 'border-wood-200 bg-wood-50 opacity-50 cursor-not-allowed'
                  : 'border-wood-200 bg-white hover:border-felt-400 hover:bg-felt-50'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`p-1.5 rounded-lg bg-gradient-to-br ${buttonColors[action.color]} text-white`}>
                  {action.icon}
                </span>
                <span className="font-bold text-wood-900">{action.label}</span>
              </div>
              <p className="text-xs text-wood-600 mb-1">{action.desc}</p>
              <p className="text-xs font-medium text-wood-500">{action.cost}</p>
            </button>
          ))}
        </div>

        <div className="bg-wood-50 rounded-xl p-4 mb-6">
          <h3 className="font-bold text-wood-800 mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> 调整单价
            <span className="text-sm font-normal text-wood-500">
              (当前: ¥{basePrice}{priceAdjusted !== 0 && <span className={priceAdjusted > 0 ? 'text-green-600' : 'text-red-600'}> ({priceAdjusted > 0 ? '+' : ''}{priceAdjusted})</span>})
            </span>
          </h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSelectAction('adjustPriceDown')}
              disabled={actionPoints < GAME_CONFIG.ADJUST_PRICE_AP_COST || basePrice <= 20}
              className="flex items-center gap-1 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors"
            >
              <ArrowDown className="w-4 h-4" /> 降价¥{GAME_CONFIG.PRICE_STEP}
            </button>
            <button
              onClick={() => handleSelectAction('adjustPriceUp')}
              disabled={actionPoints < GAME_CONFIG.ADJUST_PRICE_AP_COST || basePrice >= 150}
              className="flex items-center gap-1 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors"
            >
              <ArrowUp className="w-4 h-4" /> 涨价¥{GAME_CONFIG.PRICE_STEP}
            </button>
            <span className="text-xs text-wood-500">消耗 {GAME_CONFIG.ADJUST_PRICE_AP_COST} AP</span>
          </div>
        </div>

        {selectedAction && (
          <div className="bg-felt-50 rounded-xl p-4 mb-6 border border-felt-200">
            <p className="text-sm text-felt-800">
              {selectedAction === 'wax' && '请选择要打蜡的台面'}
              {selectedAction === 'replace' && '请选择要更换升级的台面'}
            </p>
          </div>
        )}

        <h3 className="font-bold text-wood-900 mb-3">选择台面</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tables.map((table) => (
            <TableCard
              key={table.id}
              table={table}
              selectable={!!selectedAction}
              selected={selectedTableId === table.id}
              onClick={() => handleSelectTable(table.id)}
            />
          ))}
        </div>
      </div>

      <button
        onClick={() => handleSelectAction('endTurn')}
        className="w-full flex items-center justify-center gap-2 bg-wood-900 hover:bg-wood-800 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
      >
        <Play className="w-5 h-5" />
        结束回合
      </button>
    </div>
  );
}
