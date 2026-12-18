import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AXES, ZERO_SCORES, type Scores } from '../lib/performance';

interface Row {
  axis: string;
  value: number;
  help: string;
}

function AxisTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: Row }[] }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="max-w-[220px] rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-lg">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-medium text-ink">{row.axis}</span>
        <span className="font-mono text-stone-600">{row.value}/100</span>
      </p>
      <p className="mt-1 leading-snug text-stone-600">{row.help}</p>
    </div>
  );
}

/**
 * Radar over the five performance axes. Loaded lazily (Recharts is large).
 * `scores === null` means there is no data yet: everything draws at 0, muted.
 */
export default function PerformanceChart({ scores }: { scores: Scores | null }) {
  const muted = scores === null;
  const s = scores ?? ZERO_SCORES;
  const data: Row[] = AXES.map((a) => ({ axis: a.label, value: Math.round(s[a.id]), help: a.help }));

  return (
    <div>
      <div className="h-[260px]" role="img" aria-label={`Performance radar: ${data.map((d) => `${d.axis} ${d.value}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="70%" margin={{ top: 8, right: 44, bottom: 8, left: 44 }}>
            <PolarGrid stroke="#e7e5e4" />
            <PolarAngleAxis dataKey="axis" tick={{ fill: muted ? '#78716c' : '#44403c', fontSize: 12 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} tickCount={5} />
            <Radar dataKey="value" stroke="#0f766e" strokeWidth={2} fill="#14b8a6" fillOpacity={0.22} isAnimationActive={!muted} />
            <Tooltip content={<AxisTooltip />} cursor={false} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <dl className="mt-2 grid grid-cols-5 gap-1 text-center">
        {data.map((d) => (
          <div key={d.axis} title={d.help}>
            <dt className="text-[10px] text-stone-500 sm:text-[11px]">{d.axis}</dt>
            <dd className={`font-mono text-sm font-semibold ${muted ? 'text-stone-500' : 'text-ink'}`}>{d.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
