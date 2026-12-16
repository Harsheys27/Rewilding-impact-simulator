import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { SimulationResult } from '@/lib/types';

const COLORS = [
  'hsl(175, 80%, 48%)',
  'hsl(0, 72%, 55%)',
  'hsl(145, 65%, 45%)',
  'hsl(38, 92%, 55%)',
  'hsl(210, 80%, 55%)',
  'hsl(280, 70%, 55%)',
  'hsl(30, 80%, 50%)',
  'hsl(330, 70%, 55%)',
];

export function PopulationChart({ result, onStepChange }: { result: SimulationResult; onStepChange?: (index: number) => void }) {
  const [cursor, setCursor] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const last = Math.max(0, result.steps.length - 1);
  const index = Math.min(cursor ?? last, last);
  useEffect(() => {
    if (!playing || index >= last) return;
    const timer = window.setTimeout(() => setCursor(index + 1), 240);
    return () => window.clearTimeout(timer);
  }, [playing, index, last]);
  useEffect(() => { onStepChange?.(index); }, [index, onStepChange]);
  const speciesNames = Object.keys(result.steps[0]?.populations ?? {});

  const data = result.steps.map((step, i) => ({
    year: step.year,
    ...(i <= index ? step.populations : {}),
  }));

  return (
    <div className="panel">
      <h3 className="data-label mb-3">Population Dynamics Over Time</h3>
      <div className="lab-playback">
        <button type="button" onClick={() => { if (playing && index < last) { setPlaying(false); } else { setCursor(index >= last ? 0 : index); setPlaying(true); } }}>{playing && index < last ? 'Pause' : 'Play'}</button>
        <input aria-label="Population playback year" type="range" min={0} max={last} value={index} onChange={e => { setPlaying(false); setCursor(Number(e.target.value)); }} />
        <span>Year {result.steps[index]?.year ?? '—'}</span>
        <button type="button" onClick={() => { setPlaying(false); setCursor(null); }}>Full result</button>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Playback of recorded simulation steps; not a new experiment.</p>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 18%)" />
          <XAxis dataKey="year" stroke="hsl(215, 15%, 55%)" tick={{ fontSize: 11 }} label={{ value: 'Year', position: 'insideBottom', offset: -3, fill: 'hsl(215, 15%, 55%)' }} />
          <YAxis stroke="hsl(215, 15%, 55%)" tick={{ fontSize: 11 }} label={{ value: 'Population', angle: -90, position: 'insideLeft', fill: 'hsl(215, 15%, 55%)' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(220, 22%, 10%)',
              border: '1px solid hsl(220, 18%, 18%)',
              borderRadius: '6px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          {speciesNames.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
