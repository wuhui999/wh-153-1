import { Table } from '../types';
import { getWearColor, getWearLabel } from '../utils/gameLogic';

interface TableCardProps {
  table: Table;
  selectable?: boolean;
  selected?: boolean;
  onClick?: () => void;
}

export function TableCard({ table, selectable = false, selected = false, onClick }: TableCardProps) {
  const wearColor = getWearColor(table.wear);
  const wearLabel = getWearLabel(table.wear);
  const isBroken = table.wear >= 90;

  return (
    <div
      onClick={onClick}
      className={`
        relative rounded-2xl overflow-hidden transition-all duration-300
        ${selectable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-card-hover' : ''}
        ${selected ? 'ring-4 ring-felt-500 -translate-y-1 shadow-card-hover' : ''}
        ${isBroken ? 'opacity-60 grayscale' : ''}
        shadow-card bg-white
      `}
    >
      <div
        className="h-32 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #2E7D32 0%, #1c3f1f 100%)`,
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 left-4 right-4 h-1 bg-white/30 rounded" />
          <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-white/20 rounded" />
          <div className="absolute bottom-4 left-4 right-4 h-1 bg-white/30 rounded" />
        </div>

        <div className="absolute top-3 right-3 flex gap-1">
          {Array.from({ length: table.quality }).map((_, i) => (
            <span key={i} className="text-gold-400 text-sm">★</span>
          ))}
        </div>

        <div className="absolute bottom-3 left-3">
          <span className="font-display text-xl font-bold text-white drop-shadow-lg">
            {table.name}
          </span>
        </div>

        {isBroken && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
              维修中
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-wood-700">{wearLabel}</span>
          <span className="text-sm font-bold" style={{ color: wearColor }}>
            {table.wear.toFixed(0)}%
          </span>
        </div>

        <div className="h-2 bg-wood-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${table.wear}%`,
              backgroundColor: wearColor,
            }}
          />
        </div>
      </div>
    </div>
  );
}
