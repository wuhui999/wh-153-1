import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { NavBar } from "@/components/NavBar";
import { Home } from "@/pages/Home";
import { Action } from "@/pages/Action";
import { Events } from "@/pages/Events";
import { Stats } from "@/pages/Stats";
import { Settlement } from "@/pages/Settlement";
import { useGameStore } from "@/store/gameStore";

function AppContent() {
  const { pendingSettlement } = useGameStore();

  return (
    <div className="min-h-screen bg-wood-pattern">
      <NavBar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/action" element={<Action />} />
          <Route path="/events" element={<Events />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settlement" element={<Settlement />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {pendingSettlement && (
          <div className="fixed bottom-6 right-6 z-40 animate-slide-up">
            <button
              onClick={() => (window.location.href = '/settlement')}
              className="flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-wood-900 px-5 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
            >
              🏆 查看季度结算
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
