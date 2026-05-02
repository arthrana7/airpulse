import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { getPollutantLabel } from '../../services/airAPI';

const POL_COLORS = ['#3b82f6','#6366f1','#8b5cf6','#a855f7','#ec4899','#f43f5e'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{ background:'var(--surface)', border:'1px solid var(--border-strong)', boxShadow:'var(--shadow-md)' }}>
      <p className="t2 mb-0.5">{getPollutantLabel(label)}</p>
      <p className="font-mono font-semibold t1">{payload[0].value} μg/m³</p>
    </div>
  );
};

export default function PollutantChart({ pollutants }) {
  const data = Object.entries(pollutants || {})
    .filter(([k,v]) => v != null && !['t','h','p'].includes(k))
    .map(([key, value]) => ({ key, name: key.toUpperCase(), value: parseFloat(value.toFixed(1)) }));

  if (!data.length) return <div className="h-32 flex items-center justify-center t3 text-sm">No pollutant data</div>;

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top:5, right:5, left:-20, bottom:5 }}>
        <CartesianGrid strokeDasharray="2 2" stroke="var(--border)" vertical={false}/>
        <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text-3)', fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false}/>
        <YAxis tick={{ fontSize:10, fill:'var(--text-3)', fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false}/>
        <Tooltip content={<CustomTooltip/>}/>
        <Bar dataKey="value" radius={[5,5,0,0]}>
          {data.map((_, i) => <Cell key={i} fill={POL_COLORS[i % POL_COLORS.length]}/>)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
