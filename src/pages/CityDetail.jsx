import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCityAQI, addFavourite, removeFavourite } from '../store/slices/airSlice';
import { getAQICategory, getPollutantLabel } from '../services/airAPI';
import AQIGauge from '../components/charts/AQIGauge';
import PollutantChart from '../components/charts/PollutantChart';
import HistoryChart from '../components/charts/HistoryChart';
import { DetailSkeleton } from '../components/ui/Skeleton';
import { ArrowLeft, Star, RefreshCw, Wind, AlertTriangle } from 'lucide-react';

const AQI_SCALE = [
  { range:'0–50',   label:'Good',           color:'#22c55e', desc:'Satisfactory, minimal risk.' },
  { range:'51–100', label:'Moderate',        color:'#eab308', desc:'Acceptable; some pollutants may pose risk for sensitive people.' },
  { range:'101–150',label:'Unhealthy (SG)',  color:'#f97316', desc:'Sensitive groups may experience effects.' },
  { range:'151–200',label:'Unhealthy',       color:'#ef4444', desc:'Everyone may experience effects.' },
  { range:'201–300',label:'Very Unhealthy',  color:'#a855f7', desc:'Health alert: serious effects for all.' },
  { range:'300+',   label:'Hazardous',       color:'#991b1b', desc:'Emergency conditions.' },
];

export default function CityDetail() {
  const { cityName } = useParams();
  const dispatch = useDispatch();
  const { current, loading, error, favourites } = useSelector(s => s.air);
  const decoded = decodeURIComponent(cityName);
  const isFav   = favourites.includes(decoded);
  const isCurrent = current?.city?.toLowerCase() === decoded.toLowerCase();

  useEffect(() => {
    dispatch(fetchCityAQI(decoded));
  }, [decoded]);

  const cat = getAQICategory(current?.aqi);

  if (loading) return <div className="pt-8"><DetailSkeleton/></div>;
  if (error) return (
    <div className="card p-8 text-center mt-8">
      <AlertTriangle size={32} className="mx-auto text-rose-500 mb-3"/>
      <p className="font-semibold t1 mb-1">Failed to load data</p>
      <p className="text-xs t3 mb-4">{error}</p>
      <button onClick={()=>dispatch(fetchCityAQI(decoded))}
        className="px-4 py-1.5 rounded-lg text-sm font-medium text-white bg-blue-500">Retry</button>
    </div>
  );
  if (!current) return null;

  return (
    <div className="animate-fade-in space-y-5">
      {/* Back + actions */}
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-1.5 text-sm t2 hover:t1 transition-colors">
          <ArrowLeft size={15}/> Back
        </Link>
        <div className="flex items-center gap-2">
          <button onClick={()=>dispatch(fetchCityAQI(decoded))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all hover:opacity-80"
            style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--text-2)' }}>
            <RefreshCw size={13} className={loading?'animate-spin':''}/> Refresh
          </button>
          <button onClick={()=>isFav?dispatch(removeFavourite(decoded)):dispatch(addFavourite(decoded))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
            style={{ background:isFav?'rgba(245,158,11,0.12)':'var(--surface2)', border:`1px solid ${isFav?'rgba(245,158,11,0.3)':'var(--border-strong)'}`, color:isFav?'#f59e0b':'var(--text-2)' }}>
            <Star size={13} fill={isFav?'#f59e0b':'none'}/>{isFav?'Saved':'Save City'}
          </button>
        </div>
      </div>

      {/* Hero gauge */}
      <div className="card p-6" style={{ background:`linear-gradient(135deg,var(--surface) 0%,${cat.color}06 100%)` }}>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <AQIGauge aqi={current.aqi} size={190}/>
          <div className="flex-1 text-center md:text-left">
            <h1 className="font-display font-bold text-2xl t1 mb-0.5" style={{ fontWeight:700 }}>{current.city}</h1>
            <p className="text-sm t3 mb-3">{current.station}</p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl mb-3"
              style={{ background:`${cat.color}15`, border:`1px solid ${cat.color}25` }}>
              <span className="text-xl">{cat.emoji}</span>
              <div>
                <p className="font-semibold text-sm" style={{ color:cat.color }}>{cat.label}</p>
                <p className="text-xs t3 max-w-xs">{cat.advice}</p>
              </div>
            </div>
            <p className="text-2xs t3">Last updated: {current.updatedAt}
              {current.source==='demo'&&<span className="ml-2 px-1.5 py-0.5 rounded" style={{background:'rgba(234,179,8,0.12)',color:'#eab308',fontSize:'0.6rem'}}>DEMO</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Pollutants detail */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold t2 mb-4">Pollutant Readings</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {Object.entries(current.pollutants || {}).filter(([,v])=>v!=null).map(([key,val])=>(
            <div key={key} className="surface2 rounded-xl p-3">
              <p className="text-2xs t3 mb-1">{getPollutantLabel(key)}</p>
              <p className="font-mono font-semibold text-sm t1">{parseFloat(val).toFixed(1)}</p>
              <p className="text-2xs t3">{['t','h','p'].includes(key)?'':'μg/m³'}</p>
            </div>
          ))}
        </div>
        <PollutantChart pollutants={current.pollutants}/>
      </div>

      {/* History */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold t2 mb-4">7-Day AQI Forecast</h2>
        <HistoryChart history={current.history}/>
      </div>

      {/* AQI Scale reference */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold t2 mb-3 flex items-center gap-1.5"><Wind size={14}/> AQI Scale Reference</h2>
        <div className="space-y-2">
          {AQI_SCALE.map(s=>(
            <div key={s.range} className="flex items-center gap-3 p-2.5 rounded-lg"
              style={{ background:`${s.color}0a`, border:`1px solid ${s.color}20` }}>
              <div className="w-12 text-center font-mono text-xs font-semibold" style={{ color:s.color }}>{s.range}</div>
              <div className="w-24 font-medium text-xs" style={{ color:s.color }}>{s.label}</div>
              <div className="text-xs t3">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
