import { useId, useState } from 'react';
import type { SimulationResult } from '@/lib/types';
import '@/styles/network-motion.css';

const colors = { predation: '#ef8580', competition: '#e8bd70', mutualism: '#b9e66c' };

export function FoodWebGraph({ result, stepIndex }: { result: SimulationResult; stepIndex?: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const id = useId();
  const names = Object.keys(result.finalPopulations);
  const step = stepIndex === undefined ? undefined : result.steps[stepIndex];
  const populations = step?.populations ?? result.finalPopulations;
  const positions = names.map((name, i) => ({ name, x: 180 + 116 * Math.cos(i / names.length * Math.PI * 2 - Math.PI / 2), y: 160 + 104 * Math.sin(i / names.length * Math.PI * 2 - Math.PI / 2) }));
  const edges = result.trophicInteractions.filter(e => names.includes(e.source) && names.includes(e.target));
  const focus = selected && names.includes(selected) ? selected : null;
  return <section className="panel eco-network">
    <div className="eco-network-head"><h3 className="data-label">Trophic network</h3><span>{step ? `YEAR ${step.year}` : 'ENDPOINT'}</span></div>
    <svg viewBox="0 0 360 320" className="w-full" role="img" aria-label="Model interaction network; select species using controls below">
      <defs>{Object.entries(colors).map(([type,color]) => <marker key={type} id={`${id}-${type}`} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill={color}/></marker>)}</defs>
      {[48, 80, 116].map(r => <circle key={r} cx="180" cy="160" r={r} fill="none" stroke="#ffffff" strokeOpacity=".09"/>)}
      <path d="M180 18V302 M20 160H340" stroke="#ffffff" strokeOpacity=".08"/>
      {edges.map((e,i) => { const a = positions.find(p => p.name === e.source)!; const b = positions.find(p => p.name === e.target)!; const active = !focus || focus === e.source || focus === e.target; const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1; const path = `M${a.x+dx/len*22} ${a.y+dy/len*22} Q${(a.x+b.x)/2-dy*.14} ${(a.y+b.y)/2+dx*.14} ${b.x-dx/len*24} ${b.y-dy/len*24}`; return <g key={i} opacity={active?1:.12}><path d={path} fill="none" stroke={colors[e.type]} strokeWidth={Math.max(1,Math.min(5,1+Math.abs(e.strength)*300))} markerEnd={`url(#${id}-${e.type})`}/><path d={path} fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2 18" className="eco-flow"/></g>; })}
      {positions.map(p => <g key={p.name} opacity={!focus||focus===p.name||edges.some(e=>(e.source===focus&&e.target===p.name)||(e.target===focus&&e.source===p.name))?1:.25}><circle cx={p.x} cy={p.y} r="22" fill="#141812" stroke={focus===p.name?'#d4ff3f':'#75816c'}/><circle cx={p.x} cy={p.y} r={Math.max(3,Math.min(17,Math.log10(Math.max(0,populations[p.name]??0)+1)*4))} fill="#d4ff3f" opacity=".8"/><text x={p.x} y={p.y+34} textAnchor="middle" fill="#efeee7" fontSize="10">{p.name}</text></g>)}
    </svg>
    <div className="eco-select" aria-label="Inspect species"><button type="button" aria-pressed={!focus} onClick={()=>setSelected(null)}>All</button>{names.map(name=><button key={name} type="button" aria-pressed={focus===name} onClick={()=>setSelected(name)}>{name}</button>)}</div>
    {focus && <div className="eco-readout"><strong>{focus}</strong><span>Population: {populations[focus]?.toLocaleString() ?? 'Unavailable'}</span><span>Endpoint persistence: {result.survivalProbabilities[focus] === undefined ? 'Unavailable' : `${(result.survivalProbabilities[focus]*100).toFixed(1)}%`}</span></div>}
    <div className="eco-legend">{Object.entries(colors).map(([type,color])=><span key={type}><i style={{background:color}}/>{type}</span>)}</div>
    <details><summary>Interaction records ({edges.length})</summary>{edges.filter(e=>!focus||e.source===focus||e.target===focus).map((e,i)=><p key={i}>{e.source} → {e.target} / {e.type} / strength {e.strength}</p>)}</details>
    <p className="eco-note">Node size uses recorded population (log scale). Edges show returned model interactions, not year-specific changes. Motion is decorative.</p>
  </section>;
}
