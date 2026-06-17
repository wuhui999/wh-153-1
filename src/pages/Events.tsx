import { useGameStore } from '../store/gameStore';
import { ThumbsUp, ThumbsDown, Minus, CheckCircle } from 'lucide-react';

export function Events() {
  const { currentEvents, resolveEvent, money, reputation } = useGameStore();

  const getEventStyle = (type: string) => {
    switch (type) {
      case 'positive':
        return 'border-green-300 bg-green-50';
      case 'negative':
        return 'border-red-300 bg-red-50';
      default:
        return 'border-blue-300 bg-blue-50';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'positive':
        return <ThumbsUp className="w-6 h-6 text-green-600" />;
      case 'negative':
        return <ThumbsDown className="w-6 h-6 text-red-600" />;
      default:
        return <Minus className="w-6 h-6 text-blue-600" />;
    }
  };

  const getEffectColor = (value: number | undefined) => {
    if (!value) return '';
    return value > 0 ? 'text-green-600' : 'text-red-600';
  };

  const formatEffect = (value: number | undefined, prefix: string) => {
    if (!value) return '';
    return `${prefix}${value > 0 ? '+' : ''}${value}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-wood-900">回合事件</h2>
            <p className="text-sm text-wood-500 mt-1">处理随机事件，做出明智的决策</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <span className="text-gold-600 font-bold">¥{money.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-blue-600 font-bold">⭐ {reputation.toFixed(0)}</span>
            </div>
          </div>
        </div>

        {currentEvents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-wood-100 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-wood-400" />
            </div>
            <h3 className="font-bold text-wood-700 text-lg">暂无待处理事件</h3>
            <p className="text-wood-500 mt-2">结束回合后将生成新的随机事件</p>
          </div>
        ) : (
          <div className="space-y-4">
            {currentEvents.map((event, idx) => (
              <div
                key={event.id}
                className={`border-2 rounded-2xl p-5 animate-slide-up ${getEventStyle(event.type)}`}
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/80 flex items-center justify-center shadow-sm">
                    {getEventIcon(event.type)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-wood-900 text-lg">{event.title}</h3>
                    <p className="text-wood-600 mt-1 leading-relaxed">{event.description}</p>

                    {event.choices && event.choices.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-3">
                        {event.choices.map((choice, choiceIdx) => (
                          <button
                            key={choiceIdx}
                            onClick={() => resolveEvent(event.id, choiceIdx)}
                            className="px-5 py-3 rounded-xl bg-white hover:bg-wood-900 hover:text-white text-wood-800 font-medium shadow-sm hover:shadow-md transition-all border border-wood-200 hover:border-wood-900"
                          >
                            <span>{choice.label}</span>
                            {choice.description && (
                              <div className="text-xs mt-1 flex gap-3 flex-wrap">
                                {choice.effect.money !== undefined && (
                                  <span className={getEffectColor(choice.effect.money)}>
                                    {formatEffect(choice.effect.money, '¥')}
                                  </span>
                                )}
                                {choice.effect.reputation !== undefined && (
                                  <span className={getEffectColor(choice.effect.reputation)}>
                                    {formatEffect(choice.effect.reputation, '口碑')}
                                  </span>
                                )}
                                {choice.effect.wearAll !== undefined && (
                                  <span className={getEffectColor(-choice.effect.wearAll)}>
                                    磨损{choice.effect.wearAll > 0 ? '+' : ''}{choice.effect.wearAll}%
                                  </span>
                                )}
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
