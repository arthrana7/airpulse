import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { airAPI, getAQICategory } from '../services/airAPI';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { Plus, X, BarChart2 } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

const PRESET = ['Delhi','New York','London','Beijing','Sydney'];

const Tip = ({ active, payload, label }) => {
  if(!active||!payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{ background:'var(--surface)', border:'1px solid var(--border-strong)', boxShadow:'var(--shadow-md)' }}>
      <p className="t3 mb-0.5">{label}</p>
      <p className="font-mono font-semibold" style={{ color:getAQICategory(payload[0].value).color }}>AQI {payload[0].value}</p>
    </div>
  );
};

export default function Compare() {
  const [cities,    setCities]    = useState([]);
  const [cityData,  setCityData]  = useState([]);
  const [input,     setInput]     = useState('');
  const [loading,   setLoading]   = useState(false);
  const [suggestions, setSuggs]   = useState([]);
  const debounced = useDebounce(input, 350);

  useEffect(()=>{
    if(debounced.length<2){ setSuggs([]); return; }
    airAPI.searchCities(debounced).then(r=>setSuggs(r.slice(0,5))).catch(()=>{});
  },[debounced]);

  const addCity = async (name) => {
    if(cities.includes(name)||cities.length>=5) return;
    setLoading(true); setInput(''); setSuggs([]);
    const data = await airAPI.fetchCity(name);
    if(data){ setCities(c=>[...c,name]); setCityData(d=>[...d,data]); }
    setLoading(false);
  };

  const removeCity = (name) => {
    setCities(c=>c.filter(x=>x!==name));
    setCityData(d=>d.filter(x=>x.city!==name));
  };

  const barData = cityData.map(c=>({ name:c.city, aqi:c.aqi, color:getAQICategory(c.aqi).color }));

  const radarData = cityData.length>0 ? Object.keys(cityData[0].pollutants||{})
    .filter(k=>!['t','h','p'].includes(k) && cityData[0].pollutants[k]!=null)
    .map(k=>({ pol:k.toUpperCase(), ...Object.fromEntries(cityData.map(c=>[c.city,c.pollutants[k]??0])) }))
    : [];

  return (
    <div className="animate-fade-in">
      <div className="mb-5">
        <h1 className="font-display font-bold text-xl t1 mb-0.5" style={{ fontWeight:700 }}>Compare Cities</h1>
        <p className="text-sm t3">Side-by-side air quality comparison (up to 5 cities)</p>
      </div>

      {/* Add city */}
      <div className="card p-4 mb-5">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <input className="inp px-3 text-sm h-9" placeholder="Add a city to compare…"
              value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{ if(e.key==='Enter'&&input) addCity(input); }}/>
            {suggestions.length>0&&(
              <div className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-10"
                style={{ background:'var(--surface)', border:'1px solid var(--border-strong)', boxShadow:'var(--shadow-lg)' }}>
                {suggestions.map((s,i)=>(
                  <button key={i} onClick={()=>addCity(s.station?.name?.split(',')[0]||s.uid)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-blue-500/10 t2">
                    {s.station?.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={()=>input&&addCity(input)} disabled={loading||cities.length>=5}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-40 transition-all">
            {loading?<div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>:<Plus size={15}/>}Add
          </button>
        </div>

        {/* Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-2xs t3">Quick add:</span>
          {PRESET.filter(p=>!cities.includes(p)).map(p=>(
            <button key={p} onClick={()=>addCity(p)}
              className="px-2.5 py-1 rounded-md text-xs transition-all hover:bg-blue-500/10"
              style={{ border:'1px solid var(--border-strong)', color:'var(--text-2)' }}>{p}</button>
          ))}
        </div>
      </div>

      {cities.length===0 ? (
        <div className="card p-10 text-center">
          <BarChart2 size={40} className="mx-auto t3 mb-3"/>
          <p className="font-semibold t1 text-sm mb-1">No cities added yet</p>
          <p className="text-xs t3">Add cities above or use the quick-add buttons</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* City chips */}
          <div className="flex flex-wrap gap-2">
            {cityData.map(c=>{
              const cat = getAQICategory(c.aqi);
              return (
                <div key={c.city} className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
                  style={{ background:`${cat.color}12`, border:`1px solid ${cat.color}25` }}>
                  <span className="text-sm font-semibold" style={{ color:cat.color }}>{c.city}</span>
                  <span className="font-mono text-xs" style={{ color:cat.color }}>{c.aqi}</span>
                  <button onClick={()=>removeCity(c.city)} className="ml-1 t3 hover:t1">
                    <X size={12}/>
                  </button>
                </div>
              );
            })}
          </div>

          {/* AQI Bar chart */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold t2 mb-4">AQI Comparison</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} margin={{ top:5,right:5,left:-20,bottom:5 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="var(--border)" vertical={false}/>
                <XAxis dataKey="name" tick={{ fontSize:11,fill:'var(--text-2)',fontFamily:'Inter' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:10,fill:'var(--text-3)',fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Bar dataKey="aqi" radius={[6,6,0,0]}>
                  {barData.map((d,i)=><Cell key={i} fill={d.color}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pollutant comparison table */}
          {cityData.length>1 && (
            <div className="card p-5 overflow-x-auto">
              <h2 className="text-sm font-semibold t2 mb-4">Pollutant Comparison</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom:'1px solid var(--border)' }}>
                    <th className="text-left pb-2 text-xs t3 font-medium">Pollutant</th>
                    {cityData.map(c=><th key={c.city} className="text-right pb-2 text-xs font-semibold t2 pl-4">{c.city}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(cityData[0].pollutants||{}).filter(k=>!['t','h','p'].includes(k)&&cityData[0].pollutants[k]!=null).map(k=>(
                    <tr key={k} style={{ borderBottom:'1px solid var(--border)' }}>
                      <td className="py-2 text-xs t3 font-mono">{k.toUpperCase()}</td>
                      {cityData.map(c=>{
                        const v=c.pollutants[k];
                        const max=Math.max(...cityData.map(x=>x.pollutants[k]??0));
                        return <td key={c.city} className="py-2 text-right pl-4 font-mono text-xs"
                          style={{ color:v===max?'#ef4444':'var(--text-1)', fontWeight:v===max?700:400 }}>
                          {v!=null?parseFloat(v).toFixed(1):'--'}
                        </td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Radar */}
          {cityData.length>=2 && radarData.length>0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold t2 mb-4">Pollutant Radar</h2>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)"/>
                  <PolarAngleAxis dataKey="pol" tick={{ fontSize:11,fill:'var(--text-3)',fontFamily:'JetBrains Mono' }}/>
                  {cityData.map((c,i)=>{
                    const colors=['#3b82f6','#22c55e','#f97316','#a855f7','#ef4444'];
                    return <Radar key={c.city} name={c.city} dataKey={c.city} stroke={colors[i]} fill={colors[i]} fillOpacity={0.15} strokeWidth={2}/>;
                  })}
                </RadarChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 justify-center mt-2">
                {cityData.map((c,i)=>{
                  const colors=['#3b82f6','#22c55e','#f97316','#a855f7','#ef4444'];
                  return <span key={c.city} className="flex items-center gap-1.5 text-xs t2">
                    <span className="w-3 h-3 rounded" style={{ background:colors[i] }}/>{c.city}
                  </span>;
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
