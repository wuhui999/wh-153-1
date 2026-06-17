import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { getSettlementGrade, GAME_CONFIG, getChallengeProgress } from '../utils/gameLogic';
import { Trophy, ChevronRight, TrendingUp, Star, Droplets, DollarSign, Clock, Home, CheckCircle, XCircle, Target } from 'lucide-react';

export function Settlement() {
  const navigate = useNavigate();
  const {
    quarter,
    round,
    money,
    reputation,
    tables,
    history,
    quarterStartRound,
    pendingSettlement,
    clearSettlement,
    quarterChallenges,
  } = useGameStore();

  const quarterHistory = history.filter(
    (h) => h.round >= quarterStartRound && h.round < round
  );

  const quarterIncome = quarterHistory.reduce((sum, h) => sum + h.income, 0);
  const startMoney = quarterHistory.length > 0
    ? quarterHistory[0].money - quarterHistory[0].income
    : GAME_CONFIG.INITIAL_MONEY;
  const moneyGrowth = money - startMoney;
  const avgReputation = quarterHistory.length > 0
    ? quarterHistory.reduce((sum, h) => sum + h.reputation, 0) / quarterHistory.length
    : reputation;
  const avgWear = tables.reduce((sum, t) => sum + t.wear, 0) / tables.length;
  const totalCustomers = quarterHistory.reduce((sum, h) => sum + h.customers, 0);

  const { grade, color } = getSettlementGrade(moneyGrowth, avgReputation, avgWear);

  const roundsIntoQuarter = round - quarterStartRound;
  const roundsLeft = GAME_CONFIG.QUARTER_LENGTH - roundsIntoQuarter;

  const handleContinue = () => {
    if (pendingSettlement) {
      clearSettlement();
    }
    navigate('/');
  };

  if (!pendingSettlement) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-8 animate-fade-in">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="bg-wood-100 p-10 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-wood-200 flex items-center justify-center">
                <Clock className="w-10 h-10 text-wood-500" />
              </div>
              <h2 className="font-display text-2xl font-bold text-wood-900">还没到结算时间</h2>
              <p className="text-wood-500 mt-2">
                每 10 个回合为一个季度，到时会自动结算
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-wood-500">当前季度</span>
                  <span className="font-medium text-wood-900">第 {quarter} 季度</span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-wood-500">本季度进度</span>
                  <span className="font-medium text-wood-900">
                    {roundsIntoQuarter} / {GAME_CONFIG.QUARTER_LENGTH} 回合
                  </span>
                </div>
                <div className="h-3 bg-wood-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-felt-500 rounded-full transition-all duration-500"
                    style={{ width: `${(roundsIntoQuarter / GAME_CONFIG.QUARTER_LENGTH) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-wood-400 mt-2">
                  还有 {roundsLeft} 回合进入季度结算
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-gold-50 rounded-xl p-3 text-center">
                  <DollarSign className="w-5 h-5 mx-auto mb-1 text-gold-600" />
                  <p className="text-xs text-gold-700">当前资金</p>
                  <p className="font-bold text-gold-700">¥{money.toLocaleString()}</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <Star className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                  <p className="text-xs text-blue-700">当前口碑</p>
                  <p className="font-bold text-blue-700">{reputation.toFixed(0)}</p>
                </div>
              </div>

              <button
                onClick={() => navigate('/')}
                className="w-full flex items-center justify-center gap-2 bg-wood-900 hover:bg-wood-800 text-white py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
              >
                <Home className="w-4 h-4" />
                返回球馆
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8 pb-24 animate-fade-in">
      <div className="max-w-3xl w-full mx-4">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div
            className="relative p-10 text-center"
            style={{
              background: `linear-gradient(135deg, ${color} 0%, ${color}dd 50%, ${color}aa 100%)`,
            }}
          >
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="relative">
              <Trophy className="w-16 h-16 mx-auto mb-3 drop-shadow-lg" />
              <p className="text-white/80 text-sm mb-1">第 {quarter - 1} 季度结算</p>
              <h1 className="font-display text-8xl font-black drop-shadow-lg tracking-wider">
                {grade}
              </h1>
              <p className="text-white/90 mt-2 text-lg">
                {grade === 'S' && '完美经营！你是沙狐球馆之王 👑'}
                {grade === 'A' && '出色表现！球馆蒸蒸日上 ✨'}
                {grade === 'B' && '不错的成绩，还有提升空间 👍'}
                {grade === 'C' && '经营一般，需要更用心了 💪'}
                {grade === 'D' && '惨淡经营，再不调整就要倒闭了 😰'}
              </p>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gold-50 rounded-2xl p-4 text-center border border-gold-200">
                <DollarSign className="w-6 h-6 mx-auto mb-2 text-gold-600" />
                <p className="text-xs text-gold-700 mb-1">资金增长</p>
                <p className={`font-display text-xl font-bold ${moneyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {moneyGrowth >= 0 ? '+' : ''}¥{moneyGrowth.toLocaleString()}
                </p>
              </div>
              <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-200">
                <Star className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                <p className="text-xs text-blue-700 mb-1">平均口碑</p>
                <p className="font-display text-xl font-bold text-blue-600">
                  {avgReputation.toFixed(1)}
                </p>
              </div>
              <div className="bg-orange-50 rounded-2xl p-4 text-center border border-orange-200">
                <Droplets className="w-6 h-6 mx-auto mb-2 text-orange-600" />
                <p className="text-xs text-orange-700 mb-1">平均磨损</p>
                <p className="font-display text-xl font-bold text-orange-600">
                  {avgWear.toFixed(0)}%
                </p>
              </div>
              <div className="bg-green-50 rounded-2xl p-4 text-center border border-green-200">
                <TrendingUp className="w-6 h-6 mx-auto mb-2 text-green-600" />
                <p className="text-xs text-green-700 mb-1">季度总收入</p>
                <p className="font-display text-xl font-bold text-green-600">
                  ¥{quarterIncome.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="bg-wood-50 rounded-2xl p-5 border border-wood-200">
              <h3 className="font-bold text-wood-900 mb-3">📊 季度数据</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-wood-500">季度回合数</span>
                  <span className="font-medium text-wood-900">{quarterHistory.length} 回合</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood-500">累计客流</span>
                  <span className="font-medium text-wood-900">{totalCustomers} 人</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood-500">当前资金</span>
                  <span className="font-medium text-gold-700">¥{money.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood-500">当前口碑</span>
                  <span className="font-medium text-blue-700">{reputation.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood-500">台面数量</span>
                  <span className="font-medium text-wood-900">{tables.length} 张</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood-500">最高磨损</span>
                  <span
                    className="font-medium"
                    style={{ color: Math.max(...tables.map(t => t.wear)) > 70 ? '#E53935' : '#43A047' }}
                  >
                    {Math.max(...tables.map(t => t.wear)).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            {pendingSettlement && quarterChallenges.length > 0 && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200">
                <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5" /> 季度挑战结算
                </h3>
                <div className="space-y-3">
                  {quarterChallenges.map((challenge) => {
                    const progress = getChallengeProgress(challenge, quarterHistory, reputation, tables);
                    const isCompleted = challenge.evaluated ? challenge.completed : progress.current >= progress.target;

                    return (
                      <div
                        key={challenge.id}
                        className={`rounded-xl p-3 border flex items-center gap-3 ${
                          isCompleted
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="shrink-0">
                          {isCompleted ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : (
                            <XCircle className="w-6 h-6 text-red-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-wood-900">{challenge.description}</p>
                          <p className="text-xs text-wood-600 mt-0.5">{progress.display}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          {isCompleted ? (
                            <div className="text-xs">
                              {challenge.reward.money && (
                                <p className="text-green-700 font-semibold">+¥{challenge.reward.money.toLocaleString()}</p>
                              )}
                              {challenge.reward.reputation && (
                                <p className="text-blue-700 font-semibold">+⭐{challenge.reward.reputation}</p>
                              )}
                            </div>
                          ) : (
                            <div className="text-xs">
                              {challenge.penalty.money && (
                                <p className="text-red-600 font-semibold">-¥{challenge.penalty.money.toLocaleString()}</p>
                              )}
                              {challenge.penalty.reputation && (
                                <p className="text-red-600 font-semibold">-⭐{challenge.penalty.reputation}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-amber-200 text-xs text-amber-800">
                  挑战奖励/惩罚已计入本季度结算
                </div>
              </div>
            )}

            <div className="bg-felt-50 rounded-2xl p-5 border border-felt-300">
              <h3 className="font-bold text-felt-700 mb-2">💡 经营建议</h3>
              <ul className="text-sm text-felt-800 space-y-1.5">
                {avgWear > 60 && <li>• 台面磨损偏高，建议增加打蜡频率或考虑换台</li>}
                {avgReputation < 60 && <li>• 口碑较低，可以尝试举办赛事提升知名度</li>}
                {moneyGrowth < 0 && <li>• 本季度亏损，注意控制成本，优化定价策略</li>}
                {totalCustomers < 100 && <li>• 客流较少，可以考虑降低价格吸引顾客</li>}
                {grade === 'S' && <li>• 继续保持！尝试挑战更高的经营目标</li>}
                {grade === 'A' && <li>• 经营有道！适当扩张可以获得更高收益</li>}
                {avgWear <= 60 && avgReputation >= 60 && moneyGrowth >= 0 && totalCustomers >= 100 && grade !== 'S' && grade !== 'A' && (
                  <li>• 整体状况不错，继续平衡好成本和口碑</li>
                )}
              </ul>
            </div>

            <button
              onClick={handleContinue}
              className="w-full flex items-center justify-center gap-2 bg-wood-900 hover:bg-wood-800 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
            >
              继续经营
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
