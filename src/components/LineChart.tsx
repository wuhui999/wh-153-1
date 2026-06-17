interface LineChartProps {
  data: number[];
  labels: string[];
  color?: string;
  height?: number;
  yLabel?: string;
}

export function LineChart({ data, labels, color = '#2E7D32', height = 200, yLabel }: LineChartProps) {
  const width = 600;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-wood-400 text-sm">
        暂无数据，请先进行游戏
      </div>
    );
  }

  const maxValue = Math.max(...data, 1);
  const minValue = Math.min(...data, 0);
  const valueRange = maxValue - minValue || 1;

  const points = data.map((value, index) => {
    const x = padding.left + (index / Math.max(data.length - 1, 1)) * chartWidth;
    const y = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
    return { x, y, value };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const yTicks = 4;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) => {
    return minValue + (valueRange * i) / yTicks;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      {yTickValues.map((value, i) => {
        const y = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
        return (
          <g key={i}>
            <line
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke="#e6d1b8"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              textAnchor="end"
              fill="#70402e"
              fontSize="10"
            >
              {value.toFixed(0)}
            </text>
          </g>
        );
      })}

      {yLabel && (
        <text
          x={12}
          y={padding.top + chartHeight / 2}
          textAnchor="middle"
          fill="#70402e"
          fontSize="11"
          transform={`rotate(-90, 12, ${padding.top + chartHeight / 2})`}
        >
          {yLabel}
        </text>
      )}

      <path
        d={`${pathD} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`}
        fill={color}
        fillOpacity="0.1"
      />

      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2" />
          {(i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0) && (
            <text
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              fill="#70402e"
              fontSize="10"
            >
              {labels[i]}
            </text>
          )}
          <title>{`${labels[i]}: ${p.value.toFixed(1)}`}</title>
        </g>
      ))}
    </svg>
  );
}
