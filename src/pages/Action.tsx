import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { TableCard } from '../components/TableCard';
import { Sparkles, RefreshCw, Trophy, SlidersHorizontal, ChevronRight, AlertCircle } from 'lucide-react';
import { GAME_CONFIG } from '../utils/gameLogic';
import { useNavigate } from 'react-router-dom';

type SelectedAction = 'wax' | 'replace' | 'tournament' | 'priceUp' | 'priceDown' | null;

export function Action() {
  const navigate = useNavigate();
  const {
    actionPoints,
    money,
    basePrice,
    tables,
    tournamentThisRound,
    waxTable,
    replaceTable,
    hostTournament,
    adjustPrice,
    endTurn,
    currentEvents,
  } = useGameStore();

  const [selectedAction, setSelectedAction] = useState<SelectedAction>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 2500);
  };

  const needsTable = selectedAction === 'wax' || selectedAction === 'replace';

  const handleTableClick = (tableId: number) => {
    if (!needsTable) return;

    let success = false;
    if (selectedAction === 'wax') {
      success = waxTable(tableId);
      if (success) showMessage(`打蜡成功！磨损降低${GAME_CONFIG.WAX_EFFECT}%`, 'success');
      else showMessage('行动点不足或资金不足', 'error');
    } else if (selectedAction === 'replace') {
      success = replaceTable(tableId);
      if (success) showMessage('换台成功！台面焕然一新', 'success');
      else showMessage('行动点不足或资金不足', 'error');
    }

    if (success) setSelectedAction(null);
  };

  const handleAction = (action: SelectedAction) => {
    if (action === 'tournament') {
      if (tournamentThisRound) {
        showMessage('本回合已经举办过赛事了', 'error');
        return;
      }
      const success = hostTournament();
      if (success) {
        showMessage('赛事举办成功！收入翻倍，口碑提升', 'success');
        setSelectedAction(null);
      } else {
        showMessage('行动点不足或资金不足', 'error');
      }
    } else if (action === 'priceUp' || action === 'priceDown') {
      const delta = action === 'priceUp' ? GAME_CONFIG.PRICE_STEP : -GAME_CONFIG.PRICE_STEP;
      const success = adjustPrice(delta);
      if (success) {
        showMessage(`单价调整为¥${basePrice + delta}`, 'success');
        setSelectedAction(null);
      } else {
        showMessage('行动点不足或价格超出范围（20-150）', 'error');
      }
    } else {
      setSelectedAction(selectedAction === action ? null : action);
    }
  };

  const handleEndTurn = () => {
    endTurn();
    showMessage('回合结束！', 'success');
    if (currentEvents.length > 0 || useGameStore.getState().currentEvents.length > 0) {
      setTimeout(() => navigate('/events'), 500);
    }
  };

  const ActionButton = ({
    action,
    icon: Icon,
    title,
    cost,
    apCost,
    description,
    disabled = false,
  }: {
    action: SelectedAction;
    icon: React.ElementType;
    title: string;
    cost?: string;
    apCost: number;
    description: string;
    disabled?: boolean;
  }) => (
    <button
      onClick={() => handleAction(action)}
      disabled={disabled}
      className={`
        text-left p-5 rounded-2xl border-2 transition-all duration-200
        ${selectedAction === action
          ? 'bg-felt-50 border-felt-500 shadow-card-hover -translate-y-0.5'
          : 'bg-white border-wood-200 hover:border-felt-400 hover:shadow-card hover:-translate-y-0.5'}
        ${disabled ? 'opacity-50 cursor-not-allowed hover:translate-y-0 hover:shadow-card' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className={`p-2.5 rounded-xl ${selectedAction === action ? 'bg-felt-500 text-white' : 'bg-wood-100 text-wood-700'}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-wood-900">{title}</h3>
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
              {apCost} 行动点
            </span>
          </div>
          {cost && <p className="text-sm text-gold-600 font-medium mt-0.5">{cost}</p>}
          <p className="text-sm text-wood-500 mt-1.5 leading-relaxed">{description}</p>
        </div>
      </div>
    </button>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {message && (
        <div
          className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-lg animate-slide-up flex items-center gap-2 ${
            message.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          <AlertCircle className="w-5 h-5" />
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-sm text-wood-500">剩余行动点</p>
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: GAME_CONFIG.ACTION_POINTS_PER_TURN }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i < actionPoints ? 'bg-gold-400 text-wood-900' : 'bg-wood-100 text-wood-400'
                    }`}
                  >
                    ⚡
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-wood-500">当前单价</p>
              <p className="font-display text-2xl font-bold text-wood-900 mt-1">¥{basePrice}/局</p>
            </div>
            <div>
              <p className="text-sm text-wood-500">可用资金</p>
              <p className="font-display text-2xl font-bold text-gold-600 mt-1">¥{money.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ActionButton
          action="wax"
          icon={Sparkles}
          title="打蜡"
          cost={`¥${GAME_CONFIG.WAX_COST}/台`}
          apCost={GAME_CONFIG.WAX_AP_COST}
          description={`为选中台面打蜡，降低磨损${GAME_CONFIG.WAX_EFFECT}%`}
        />
        <ActionButton
          action="replace"
          icon={RefreshCw}
          title="换台"
          cost={`¥${GAME_CONFIG.REPLACE_COST}/台`}
          apCost={GAME_CONFIG.REPLACE_AP_COST}
          description="更换全新台面，磨损归零并提升品质"
        />
        <ActionButton
          action="tournament"
          icon={Trophy}
          title="举办赛事"
          cost={`¥${GAME_CONFIG.TOURNAMENT_COST}`}
          apCost={GAME_CONFIG.TOURNAMENT_AP_COST}
          description={`本回合收入×${GAME_CONFIG.TOURNAMENT_INCOME_MULTIPLIER}，口碑+${GAME_CONFIG.TOURNAMENT_REPUTATION_BONUS}，全体磨损+${GAME_CONFIG.TOURNAMENT_WEAR_BONUS}`}
          disabled={tournamentThisRound}
        />
        <div className="grid grid-cols-2 gap-4">
          <ActionButton
            action="priceUp"
            icon={SlidersHorizontal}
            title="涨价"
            apCost={GAME_CONFIG.ADJUST_PRICE_AP_COST}
            description={`单价+¥${GAME_CONFIG.PRICE_STEP}，客流可能减少`}
          />
          <ActionButton
            action="priceDown"
            icon={SlidersHorizontal}
            title="降价"
            apCost={GAME_CONFIG.ADJUST_PRICE_AP_COST}
            description={`单价-¥${GAME_CONFIG.PRICE_STEP}，客流可能增加`}
          />
        </div>
      </div>

      {needsTable && (
        <div className="bg-felt-50 border-2 border-felt-300 rounded-2xl p-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🎯</span>
            <h3 className="font-bold text-wood-900">
              请选择要{selectedAction === 'wax' ? '打蜡' : '更换'}的台面
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                selectable
                onClick={() => handleTableClick(table.id)}
              />
            ))}
          </div>
        </div>
      )}

      {tournamentThisRound && (
        <div className="bg-gold-50 border border-gold-300 rounded-2xl p-4 flex items-center gap-3">
          <Trophy className="w-6 h-6 text-gold-600" />
          <p className="text-sm text-gold-800">本回合已安排赛事，结算时收入将翻倍！</p>
        </div>
      )}

      <div className="h-24" />

      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-wood-200 p-4 shadow-[0_-4px_20px_-4px_rgba(93,64,55,0.15)]">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={handleEndTurn}
            className="w-full flex items-center justify-center gap-2 bg-felt-600 hover:bg-felt-700 active:bg-felt-800 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            结束回合
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
