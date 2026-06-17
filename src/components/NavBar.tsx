import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Zap, Calendar, BarChart3, Trophy, Save, RotateCcw, Check } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export function NavBar() {
  const location = useLocation();
  const { round, quarter, money, reputation, actionPoints, saveGame, resetGame, currentEvents } = useGameStore();
  const [showSaved, setShowSaved] = useState(false);

  const handleSave = () => {
    saveGame();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 1800);
  };

  const handleReset = () => {
    if (confirm('确定要重新开始游戏吗？当前进度将丢失。')) {
      resetGame();
    }
  };

  return (
    <nav className="bg-wood-900 text-wood-100 shadow-lg sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 relative">
        {showSaved && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-4 py-2 bg-felt-600 text-white rounded-lg shadow-lg z-50 animate-slide-up flex items-center gap-2 text-sm">
            <Check className="w-4 h-4" />
            已保存
          </div>
        )}

        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎱</span>
            <div>
              <h1 className="font-display text-lg font-bold text-gold-400">沙狐球馆</h1>
              <p className="text-xs text-wood-300">第{quarter}季度 · 第{round}回合</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="text-gold-400">💰</span>
              <span className="font-semibold">¥{money.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-blue-400">⭐</span>
              <span className="font-semibold">{reputation.toFixed(0)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="font-semibold">{actionPoints}/2</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleSave}
              className={`p-2 rounded-lg transition-all ${
                showSaved ? 'bg-felt-600 text-white' : 'hover:bg-wood-800'
              }`}
              title="保存游戏"
            >
              {showSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
            </button>
            <button
              onClick={handleReset}
              className="p-2 hover:bg-wood-800 rounded-lg transition-colors"
              title="重新开始"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="md:hidden flex items-center justify-around py-2 border-t border-wood-800 text-xs">
          <div className="flex items-center gap-1">
            <span className="text-gold-400">💰</span>
            <span>{money.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <span>⭐</span>
            <span>{reputation.toFixed(0)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            <span>{actionPoints}/2</span>
          </div>
        </div>

        <div className="flex items-center gap-1 pb-2 overflow-x-auto">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-felt-600 text-white shadow-md'
                  : 'text-wood-200 hover:bg-wood-800'
              }`
            }
          >
            <Home className="w-4 h-4" />
            球馆
          </NavLink>
          <NavLink
            to="/action"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-felt-600 text-white shadow-md'
                  : 'text-wood-200 hover:bg-wood-800'
              }`
            }
          >
            <Zap className="w-4 h-4" />
            操作
          </NavLink>
          <NavLink
            to="/events"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-felt-600 text-white shadow-md'
                  : 'text-wood-200 hover:bg-wood-800'
              }`
            }
          >
            <Calendar className="w-4 h-4" />
            事件
            {currentEvents.length > 0 && (
              <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                {currentEvents.length}
              </span>
            )}
          </NavLink>
          <NavLink
            to="/stats"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-felt-600 text-white shadow-md'
                  : 'text-wood-200 hover:bg-wood-800'
              }`
            }
          >
            <BarChart3 className="w-4 h-4" />
            统计
          </NavLink>
          <NavLink
            to="/settlement"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-felt-600 text-white shadow-md'
                  : 'text-wood-200 hover:bg-wood-800'
              }`
            }
          >
            <Trophy className="w-4 h-4" />
            结算
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
