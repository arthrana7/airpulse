import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { getAQICategory } from '../../services/airAPI';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const aqi = payload[0].value;
  const cat = getAQICategory(aqi);
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{ background:'var(--surface)', border:'1px solid var(--border-strong)', boxShadow:'var(--shadow-md)' }}>
      <p className="t3 mb-0.5">{label}</p>
      <p className="font-mono font-semibold" style={{ color:cat.color }}>AQI {aqi}</p>
      <p className="t3">{cat.label}</p>
    </div>
  );
};

export default function HistoryChart({ history }) {
  if (!history?.length) return <div className="h-32 flex items-center justify-center t3 text-sm">No forecast data</div>;
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={history} margin={{ top:5, right:5, left:-20, bottom:0 }}>
        <defs>
          <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#3b82f6" stopOpacity={0.3}/>
            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 2" stroke="var(--border)" vertical={false}/>
        <XAxis dataKey="date" tick={{ fontSize:10, fill:'var(--text-3)', fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false}/>
        <YAxis tick={{ fontSize:10, fill:'var(--text-3)', fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false} domain={['auto','auto']}/>
        <Tooltip content={<CustomTooltip/>}/>
        <ReferenceLine y={100} stroke="rgba(249,115,22,0.3)" strokeDasharray="4 4"/>
        <ReferenceLine y={50}  stroke="rgba(34,197,94,0.3)"  strokeDasharray="4 4"/>
        <Area type="monotone" dataKey="aqi" stroke="#3b82f6" strokeWidth={2} fill="url(#aqiGrad)"
          dot={{ r:3, fill:'#3b82f6', strokeWidth:0 }} activeDot={{ r:5, fill:'#3b82f6' }}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}
