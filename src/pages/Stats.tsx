import { useGameStore } from '../store/gameStore';
import { LineChart } from '../components/LineChart';
import { StatCard } from '../components/StatCard';
import { BarChart3, TrendingUp, DollarSign, Star, Droplets, Users, Target } from 'lucide-react';
import { GAME_CONFIG } from '../utils/gameLogic';

export function Stats() {
  const { history, money, reputation, tables, round, quarter, quarterStartRound } = useGameStore();

  const totalIncome = history.reduce((sum, h) => sum + h.income, 0);
  const totalCustomers = history.reduce((sum, h) => sum + h.customers, 0);
  const avgReputation = history.length > 0
    ? history.reduce((sum, h) => sum + h.reputation, 0) / history.length
    : reputation;
  const avgWear = tables.reduce((sum, t) => sum + t.wear, 0) / tables.length;

  const quarterHistory = history.filter((h) => h.round >= quarterStartRound && h.round < round);
  const quarterIncome = quarterHistory.reduce((sum, h) => sum + h.income, 0);
  const quarterCustomers = quarterHistory.reduce((sum, h) => sum + h.customers, 0);

  const wearColorKey = avgWear < 40 ? 'green' : avgWear < 70 ? 'orange' : 'red';

  const recentHistory = history.slice(-20);
  const roundLabels = recentHistory.map((h) => `R${h.round}`);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-felt-600" />
          <h2 className="font-display text-xl font-bold text-wood-900">经营统计</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard icon={<DollarSign className="w-5 h-5" />} label="累计总收入" value={`¥${totalIncome.toLocaleString()}`} color="gold" />
          <StatCard icon={<Users className="w-5 h-5" />} label="累计总客流" value={totalCustomers} subtext="人" color="blue" />
          <StatCard icon={<Star className="w-5 h-5" />} label="平均口碑" value={avgReputation.toFixed(1)} subtext="/ 100" color="green" />
          <StatCard
            icon={<Droplets className="w-5 h-5" />}
            label="当前平均磨损"
            value={`${avgWear.toFixed(0)}%`}
            color={wearColorKey as 'green' | 'orange' | 'red'}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-amber-700" />
              <h3 className="font-bold text-amber-900 text-sm">第 {quarter} 季度数据</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-amber-700">季度收入</span>
                <p className="font-bold text-amber-900">¥{quarterIncome.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-amber-700">季度客流</span>
                <p className="font-bold text-amber-900">{quarterCustomers} 人</p>
              </div>
              <div>
                <span className="text-amber-700">当前资金</span>
                <p className="font-bold text-amber-900">¥{money.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-amber-700">季度进度</span>
                <p className="font-bold text-amber-900">
                  {quarterHistory.length}/{GAME_CONFIG.QUARTER_LENGTH}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-felt-50 rounded-xl p-4 border border-felt-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-felt-700" />
              <h3 className="font-bold text-felt-900 text-sm">总体表现</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-felt-700">总回合数</span>
                <span className="font-bold text-felt-900">{round - 1} 回合</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-felt-700">当前口碑</span>
                <span className="font-bold text-felt-900">{reputation.toFixed(0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-felt-700">台面数量</span>
                <span className="font-bold text-felt-900">{tables.length} 张</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-felt-700">平均每回合收入</span>
                <span className="font-bold text-felt-900">
                  ¥{history.length > 0 ? Math.round(totalIncome / history.length).toLocaleString() : 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-bold text-wood-900 mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-gold-600" />
            资金趋势
          </h3>
          <LineChart
            data={recentHistory.map((h) => h.money)}
            labels={roundLabels}
            color="#FFB300"
            yLabel="资金(¥)"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-bold text-wood-900 mb-4 flex items-center gap-2">
            <Star className="w-4 h-4 text-blue-600" />
            口碑趋势
          </h3>
          <LineChart
            data={recentHistory.map((h) => h.reputation)}
            labels={roundLabels}
            color="#1E88E5"
            yLabel="口碑"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-bold text-wood-900 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-green-600" />
            客流趋势
          </h3>
          <LineChart
            data={recentHistory.map((h) => h.customers)}
            labels={roundLabels}
            color="#43A047"
            yLabel="人数"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-bold text-wood-900 mb-4 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-orange-600" />
            平均磨损趋势
          </h3>
          <LineChart
            data={recentHistory.map((h) => h.avgWear)}
            labels={roundLabels}
            color="#FB8C00"
            yLabel="磨损(%)"
          />
        </div>
      </div>
    </div>
  );
}
