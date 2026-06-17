import { useGameStore } from '../store/gameStore';
import { StatCard } from '../components/StatCard';
import { TableCard } from '../components/TableCard';
import { getWearColor, getChallengeProgress, GAME_CONFIG } from '../utils/gameLogic';
import { Target, TrendingUp, TrendingDown } from 'lucide-react';

export function Home() {
  const { money, reputation, round, quarter, basePrice, tables, history, quarterChallenges, quarterStartRound } = useGameStore();

  const avgWear = tables.reduce((sum, t) => sum + t.wear, 0) / tables.length;
  const lastIncome = history.length > 0 ? history[history.length - 1].income : 0;
  const lastCustomers = history.length > 0 ? history[history.length - 1].customers : 0;

  const wearColorKey = avgWear < 40 ? 'green' : avgWear < 70 ? 'orange' : 'red';

  const quarterHistory = history.filter((h) => h.round >= quarterStartRound && h.round < round);
  const roundsIntoQuarter = round - quarterStartRound;
  const quarterProgress = roundsIntoQuarter / GAME_CONFIG.QUARTER_LENGTH;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon="💰" label="资金" value={`¥${money.toLocaleString()}`} color="gold" />
        <StatCard icon="⭐" label="口碑" value={reputation.toFixed(0)} subtext="/ 100" color="blue" />
        <StatCard icon="🎯" label="当前回合" value={`${round}`} subtext={`第${quarter}季度`} color="green" />
        <StatCard icon="💵" label="单价" value={`¥${basePrice}`} subtext="/局" color="orange" />
        <StatCard
          icon="📉"
          label="平均磨损"
          value={`${avgWear.toFixed(0)}%`}
          color={wearColorKey as 'green' | 'orange' | 'red'}
        />
        <StatCard icon="👥" label="上回合客流" value={lastCustomers} subtext={`收入¥${lastIncome}`} color="gold" />
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-felt-600" />
            <h2 className="font-display text-xl font-bold text-wood-900">本季度挑战</h2>
          </div>
          <div className="text-sm text-wood-500">
            季度进度 {roundsIntoQuarter}/{GAME_CONFIG.QUARTER_LENGTH} 回合
          </div>
        </div>

        <div className="h-2 bg-wood-100 rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-felt-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, quarterProgress * 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quarterChallenges.map((challenge) => {
            const progress = getChallengeProgress(challenge, quarterHistory, reputation, tables);
            const percent = progress.target > 0
              ? Math.min(100, (progress.current / progress.target) * 100)
              : progress.current === 1 ? 100 : 0;
            const completed = percent >= 100;

            return (
              <div
                key={challenge.id}
                className={`rounded-xl p-4 border transition-all ${
                  completed
                    ? 'bg-green-50 border-green-300'
                    : progress.isOnTrack
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-orange-50 border-orange-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-wood-900 text-sm leading-relaxed">{challenge.description}</h3>
                  {completed ? (
                    <span className="text-green-600 text-xs font-semibold flex items-center gap-1 shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" /> 已完成
                    </span>
                  ) : progress.isOnTrack ? (
                    <span className="text-blue-600 text-xs font-semibold flex items-center gap-1 shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" /> 进行中
                    </span>
                  ) : (
                    <span className="text-orange-600 text-xs font-semibold flex items-center gap-1 shrink-0">
                      <TrendingDown className="w-3.5 h-3.5" /> 需加油
                    </span>
                  )}
                </div>

                <div className="text-sm font-semibold text-wood-800 mb-2">
                  {progress.display}
                </div>

                <div className="h-2 bg-white rounded-full overflow-hidden border border-wood-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      completed ? 'bg-green-500' : progress.isOnTrack ? 'bg-blue-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-wood-500">
                    奖励：
                    {challenge.reward.money && <span className="text-green-700 font-medium">+¥{challenge.reward.money.toLocaleString()} </span>}
                    {challenge.reward.reputation && <span className="text-blue-700 font-medium">+⭐{challenge.reward.reputation}</span>}
                  </span>
                  <span className="text-wood-400">
                    未完成：
                    {challenge.penalty.money && <span className="text-red-600">-¥{challenge.penalty.money.toLocaleString()} </span>}
                    {challenge.penalty.reputation && <span className="text-red-600">-⭐{challenge.penalty.reputation}</span>}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-wood-900">台面状态</h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getWearColor(20) }} />
              良好
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getWearColor(60) }} />
              需维护
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getWearColor(90) }} />
              严重
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tables.map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-felt-600 to-felt-700 rounded-2xl p-6 text-white shadow-card">
        <div className="flex items-start gap-4">
          <span className="text-4xl">💡</span>
          <div>
            <h3 className="font-display text-lg font-bold text-gold-300">经营提示</h3>
            <p className="mt-2 text-sm text-felt-100 leading-relaxed">
              {avgWear > 70
                ? '台面磨损严重，顾客满意度正在下降！建议尽快打蜡或更换台面。'
                : reputation < 50
                ? '口碑较低，尝试举办赛事提升知名度，或降低价格吸引顾客。'
                : money < 2000
                ? '资金紧张，可提高单价或通过赛事快速增收，但注意控制磨损。'
                : '经营状态良好！保持台面维护，积累口碑，稳步扩张。'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
