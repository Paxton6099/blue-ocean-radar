import type { TrendPoint } from '../data/dataset';

type Props = {
  data: TrendPoint[];
  height?: number;
  color?: string;
};

// 纯SVG折线图，含渐变填充、坐标点、动画绘制
export function TrendChart({ data, height = 120, color = '#3377ff' }: Props) {
  const width = 320;
  const pad = { top: 12, right: 8, bottom: 24, left: 8 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;

  const values = data.map((d) => d.v);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const pts = data.map((d, i) => {
    const x = pad.left + (w / (data.length - 1)) * i;
    const y = pad.top + h - ((d.v - min) / range) * h;
    return { x, y, ...d };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${pad.top + h} L ${pts[0].x.toFixed(1)} ${pad.top + h} Z`;
  const gid = `grad-${color.replace('#', '')}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((r) => (
        <line
          key={r}
          x1={pad.left}
          x2={width - pad.right}
          y1={pad.top + h * r}
          y2={pad.top + h * r}
          stroke="#e2e8f0"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}
      <path d={areaPath} fill={`url(#${gid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: 1000, animation: 'draw 1.2s ease-out forwards' }}
      />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="white" stroke={color} strokeWidth="2" />
          <text
            x={p.x}
            y={height - 8}
            textAnchor="middle"
            className="fill-ink-400"
            style={{ fontSize: 9 }}
          >
            {p.m}
          </text>
        </g>
      ))}
    </svg>
  );
}
