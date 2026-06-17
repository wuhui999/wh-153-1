import { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  color?: 'gold' | 'blue' | 'green' | 'orange' | 'red';
}

const colorClasses: Record<string, string> = {
  gold: 'from-gold-50 to-gold-100 border-gold-200 text-gold-700',
  blue: 'from-blue-50 to-blue-100 border-blue-200 text-blue-700',
  green: 'from-green-50 to-green-100 border-green-200 text-green-700',
  orange: 'from-orange-50 to-orange-100 border-orange-200 text-orange-700',
  red: 'from-red-50 to-red-100 border-red-200 text-red-700',
};

export function StatCard({ icon, label, value, subtext, color = 'gold' }: StatCardProps) {
  return (
    <div
      className={`
        rounded-2xl p-4 border shadow-card bg-gradient-to-br transition-transform hover:scale-[1.02]
        ${colorClasses[color]}
      `}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium opacity-70">{label}</p>
          <p className="font-display text-2xl font-bold mt-1">{value}</p>
          {subtext && <p className="text-xs mt-1 opacity-60">{subtext}</p>}
        </div>
        <div className="text-3xl opacity-50">{icon}</div>
      </div>
    </div>
  );
}
