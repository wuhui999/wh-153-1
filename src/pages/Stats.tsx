import { useGameStore } from '../store/gameStore';
import { LineChart } from '../components/LineChart';
import { StatCard } from '../components/StatCard';

export function Stats() {
  const { history, tables, round } = useGameStore();

  const rounds = history.map((h) => `R${h.round}`);
  const moneyData = history.map((h) => h.money);
  const incomeData = history.map((h) => h.income);
  const wearData = history.map((h) => h.avgWear);
  const reputationData = history.map((h) => h.reputation);
  const customerData = history.map((h) => h.customers);

  const totalIncome = history.reduce((sum, h) => sum + h.income, 0);
  const avgIncome = history.length > 0 ? totalIncome / history.length : 0;
  const avgReputation = history.length > 0
    ? history.reduce((sum, h) => sum + h.reputation, 0) / history.length
    : 0;
  const avgWear = history.length > 0
    ? history.reduce((sum, h) => sum + h.avgWear, 0) / history.length
    : tables.reduce((sum, t) => sum + t.wear, 0) / tables.length;
  const maxWear = Math.max(...tables.map((t) => t.wear), 0);
  const totalCustomers = history.reduce((sum, h) => sum + h.customers, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon="📊" label="已过回合" value={`${history.length}`} subtext={`共${round - 1}回合`} color="blue" />
        <StatCard icon="💰" label="累计收入" value={`¥${totalIncome.toLocaleString()}`} color="gold" />
        <StatCard icon="📈" label="平均收入" value={`¥${avgIncome.toFixed(0)}`} subtext="/回合" color="green" />
        <StatCard icon="⭐" label="平均口碑" value={avgReputation.toFixed(1)} color="blue" />
        <StatCard icon="📉" label="平均磨损" value={`${avgWear.toFixed(0)}%`} color={avgWear < 50 ? 'green' : avgWear < 70 ? 'orange' : 'red'} />
        <StatCard icon="👥" label="累计客流" value={totalCustomers.toLocaleString()} color="gold" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-bold text-wood-900 mb-4">📈 资金走势</h3>
          <LineChart
            data={moneyData}
            labels={rounds}
            color="#FFB300"
            yLabel="资金(元)"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-bold text-wood-900 mb-4">💵 单回合收入</h3>
          <LineChart
            data={incomeData}
            labels={rounds}
            color="#43A047"
            yLabel="收入(元)"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-bold text-wood-900 mb-4">⭐ 口碑变化</h3>
          <LineChart
            data={reputationData}
            labels={rounds}
            color="#1E88E5"
            yLabel="口碑"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-card">
          <h3 className="font-display text-lg font-bold text-wood-900 mb-4">📉 平均磨损</h3>
          <LineChart
            data={wearData}
            labels={rounds}
            color="#FB8C00"
            yLabel="磨损(%)"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-card">
        <h3 className="font-display text-lg font-bold text-wood-900 mb-4">👥 客流变化</h3>
        <LineChart
          data={customerData}
          labels={rounds}
          color="#7B1FA2"
          height={160}
          yLabel="人数"
        />
      </div>

      <div className="bg-wood-50 rounded-2xl p-6 border border-wood-200">
        <h3 className="font-display text-lg font-bold text-wood-900 mb-4">📋 详细历史记录</h3>
        {history.length === 0 ? (
          <p className="text-wood-500 text-center py-8">暂无历史数据</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-wood-500 border-b border-wood-200">
                  <th className="py-2 px-3 font-medium">回合</th>
                  <th className="py-2 px-3 font-medium">资金</th>
                  <th className="py-2 px-3 font-medium">收入</th>
                  <th className="py-2 px-3 font-medium">客流</th>
                  <th className="py-2 px-3 font-medium">口碑</th>
                  <th className="py-2 px-3 font-medium">平均磨损</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(-15).reverse().map((h) => (
                  <tr key={h.round} className="border-b border-wood-100 hover:bg-wood-100/50">
                    <td className="py-2 px-3 font-medium text-wood-900">R{h.round}</td>
                    <td className="py-2 px-3 text-gold-700">¥{h.money.toLocaleString()}</td>
                    <td className="py-2 px-3 text-green-700">+¥{h.income}</td>
                    <td className="py-2 px-3">{h.customers}人</td>
                    <td className="py-2 px-3 text-blue-700">{h.reputation.toFixed(0)}</td>
                    <td className="py-2 px-3" style={{ color: h.avgWear > 70 ? '#E53935' : h.avgWear > 40 ? '#FB8C00' : '#43A047' }}>
                      {h.avgWear.toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
