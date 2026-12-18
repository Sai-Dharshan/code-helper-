import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useThemeColors, type ChartColors } from '../hooks/useThemeColors';
import { AXES, type Performance } from '../lib/performance';
import { Tip } from './platformDisplay';

interface Row {
  axis: string;
  value: number;
  hasData: boolean;
  help: string;
  formula: string;
  detail: string;
}

function TipBody({ row }: { row: Row }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{row.axis}</span>
        <span className="font-mono">{row.hasData ? `${row.value}/100` : 'no data'}</span>
      </span>
      <span className="mt-0.5 block text-inverse-muted">{row.help}</span>
      <span className="mt-1 block">{row.detail}</span>
      <span className="mt-1 block text-inverse-faint">{row.formula}</span>
    </>
  );
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: Row }[] }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="w-60 rounded-md bg-inverse px-2.5 py-2 text-[11px] leading-snug text-inverse shadow-lg dark:ring-1 dark:ring-line-strong">
      <TipBody row={row} />
    </div>
  );
}

/** Axis label: muted when that axis has no data. */
function AxisTick(props: { x?: number | string; y?: number | string; textAnchor?: string; payload?: { value?: string }; rows: Row[]; colors: ChartColors }) {
  const { x, y, textAnchor, payload, rows, colors } = props;
  const row = rows.find((r) => r.axis === payload?.value);
  return (
    <text x={x} y={y} textAnchor={textAnchor as 'start' | 'middle' | 'end'} dominantBaseline="central" fontSize={12} fill={row?.hasData ? colors.label : colors.labelMuted}>
      {payload?.value}
    </text>
  );
}

/** Radar over the five performance axes. Loaded lazily (Recharts is large). */
export default function PerformanceChart({ performance }: { performance: Performance }) {
  const colors = useThemeColors();
  const rows: Row[] = AXES.map((a) => {
    const s = performance[a.id];
    return { axis: a.label, value: s.value ?? 0, hasData: s.value !== null, help: a.help, formula: a.formula, detail: s.detail };
  });
  const anyData = rows.some((r) => r.hasData);

  return (
    <div>
      <div className="h-[260px]" role="img" aria-label={`Performance radar: ${rows.map((r) => `${r.axis} ${r.hasData ? r.value : 'no data'}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={rows} outerRadius="70%" margin={{ top: 8, right: 44, bottom: 8, left: 44 }}>
            <PolarGrid stroke={colors.grid} />
            <PolarAngleAxis dataKey="axis" tick={(p: object) => <AxisTick {...p} rows={rows} colors={colors} />} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} tickCount={5} />
            <Radar
              dataKey="value"
              stroke={colors.stroke}
              strokeWidth={2}
              fill={colors.fill}
              fillOpacity={0.22}
              isAnimationActive={anyData}
              dot={{ r: 2.5, fill: colors.stroke }}
            />
            <Tooltip content={<ChartTooltip />} cursor={false} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <dl className="mt-2 grid grid-cols-5 gap-1 text-center">
        {rows.map((r, i) => (
          <div key={r.axis} className="flex flex-col items-center">
            <dt className="text-[10px] text-muted sm:text-[11px]">
              <Tip text={<TipBody row={r} />} wide align={i === 0 ? 'start' : i === rows.length - 1 ? 'end' : 'center'}>
                <span className="underline decoration-line-strong decoration-dotted underline-offset-2">{r.axis}</span>
              </Tip>
            </dt>
            <dd className={`font-mono text-sm font-semibold ${r.hasData ? 'text-primary' : 'text-muted'}`}>
              {r.hasData ? r.value : <span title="No data yet">0</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
