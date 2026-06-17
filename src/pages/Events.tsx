import { useGameStore } from '../store/gameStore';
import { Calendar, CheckCircle } from 'lucide-react';

export function Events() {
  const { currentEvents, resolveEvent } = useGameStore();

  const getEventColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'from-green-50 to-emerald-50 border-green-200';
      case 'negative':
        return 'from-red-50 to-orange-50 border-red-200';
      default:
        return 'from-blue-50 to-indigo-50 border-blue-200';
    }
  };

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'positive':
        return { text: '好消息', color: 'bg-green-100 text-green-700' };
      case 'negative':
        return { text: '坏消息', color: 'bg-red-100 text-red-700' };
      default:
        return { text: '事件', color: 'bg-blue-100 text-blue-700' };
    }
  };

  if (currentEvents.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center animate-fade-in">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="bg-wood-100 p-10 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-wood-200 flex items-center justify-center">
                <Calendar className="w-10 h-10 text-wood-500" />
              </div>
              <h2 className="font-display text-2xl font-bold text-wood-900">暂无事件</h2>
              <p className="text-wood-500 mt-2">
                结束回合后可能会触发随机事件
              </p>
            </div>
            <div className="p-6">
              <div className="bg-wood-50 rounded-xl p-4 text-sm text-wood-600">
                <p className="font-semibold mb-2">📋 事件提示</p>
                <ul className="space-y-1 text-xs">
                  <li>• 每回合结束有概率触发 1-2 个随机事件</li>
                  <li>• 正面事件可以带来额外收益</li>
                  <li>• 负面事件需要做出应对选择</li>
                  <li>• 事件选择会影响资金、口碑和台面磨损</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-felt-600" />
          <h2 className="font-display text-xl font-bold text-wood-900">
            当前事件 ({currentEvents.length})
          </h2>
        </div>

        <div className="space-y-4">
          {currentEvents.map((event) => {
            const badge = getEventBadge(event.type);
            return (
              <div
                key={event.id}
                className={`rounded-2xl p-5 border-2 bg-gradient-to-br ${getEventColor(event.type)}`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badge.color}`}>
                    {badge.text}
                  </span>
                  <h3 className="font-display text-lg font-bold text-wood-900 flex-1">
                    {event.title}
                  </h3>
                </div>

                <p className="text-wood-700 mb-4 leading-relaxed">
                  {event.description}
                </p>

                {event.choices && event.choices.length > 0 && (
                  <div className="space-y-2">
                    {event.choices.map((choice, idx) => (
                      <button
                        key={idx}
                        onClick={() => resolveEvent(event.id, idx)}
                        className="w-full p-4 rounded-xl bg-white border-2 border-wood-200 hover:border-felt-500 hover:bg-felt-50 transition-all text-left group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-wood-900 group-hover:text-felt-700">
                            {choice.label}
                          </span>
                          <CheckCircle className="w-5 h-5 text-wood-300 group-hover:text-felt-500 transition-colors" />
                        </div>
                        {choice.description && (
                          <p className="text-sm text-wood-500 mt-1">
                            {choice.description}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
