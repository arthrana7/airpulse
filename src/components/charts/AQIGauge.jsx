import { useMemo } from 'react';
import { getAQICategory } from '../../services/airAPI';

/* SVG arc gauge */
export default function AQIGauge({ aqi, size = 180 }) {
  const cat = getAQICategory(aqi);

  const { dashArray, dashOffset } = useMemo(() => {
    const r     = 70;
    const circ  = 2 * Math.PI * r;
    const arc   = circ * 0.75; // 270° arc
    const pct   = aqi != null ? Math.min(1, aqi / 300) : 0;
    return { dashArray: `${arc} ${circ}`, dashOffset: -(circ * 0.125) - 0 };
  }, []);

  const { fillDash } = useMemo(() => {
    const r     = 70;
    const circ  = 2 * Math.PI * r;
    const arc   = circ * 0.75;
    const pct   = aqi != null ? Math.min(1, aqi / 300) : 0;
    const filled = arc * pct;
    return { fillDash: `${filled} ${circ}` };
  }, [aqi]);

  const cx = size / 2;
  const cy = size / 2;
  const r  = (size / 2) * 0.78;
  const circ = 2 * Math.PI * r;
  const arc  = circ * 0.75;
  const pct  = aqi != null ? Math.min(1, aqi / 300) : 0;
  const filled = arc * pct;
  const strokeW = size * 0.07;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width:size, height:size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
          <circle cx={cx} cy={cy} r={r}
            fill="none" stroke="var(--surface2)" strokeWidth={strokeW}
            strokeDasharray={`${arc} ${circ}`}
            strokeDashoffset={-(circ * 0.125)}
            strokeLinecap="round"
            transform={`rotate(135 ${cx} ${cy})`}
          />
          {/* Fill */}
          {aqi != null && (
            <circle cx={cx} cy={cy} r={r}
              fill="none" stroke={cat.color} strokeWidth={strokeW}
              strokeDasharray={`${filled} ${circ}`}
              strokeDashoffset={-(circ * 0.125)}
              strokeLinecap="round"
              transform={`rotate(135 ${cx} ${cy})`}
              style={{ transition:'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)', filter:`drop-shadow(0 0 6px ${cat.color}88)` }}
            />
          )}
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-4">
          <span className="font-display font-bold" style={{ fontSize: size * 0.22, color: cat.color, lineHeight:1, fontWeight:800 }}>
            {aqi ?? '--'}
          </span>
          <span className="font-semibold mt-1" style={{ fontSize: size * 0.075, color: cat.color }}>AQI</span>
        </div>
      </div>

      {/* Label */}
      <div className="text-center -mt-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold"
          style={{ background:`${cat.color}18`, color: cat.color, border:`1px solid ${cat.color}30` }}>
          <span>{cat.emoji}</span>
          <span>{cat.label}</span>
        </div>
      </div>
    </div>
  );
}
