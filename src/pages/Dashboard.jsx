import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchDashboard, fetchCityAQI, addHistory } from '../store/slices/airSlice';
import { getAQICategory } from '../services/airAPI';
import { DashSkeleton } from '../components/ui/Skeleton';
import AQIGauge from '../components/charts/AQIGauge';
import PollutantChart from '../components/charts/PollutantChart';
import HistoryChart from '../components/charts/HistoryChart';
import { Wind, RefreshCw, MapPin, ArrowRight, Thermometer, Droplets, Gauge } from 'lucide-react';

const DEFAULT_CITIES = ['Delhi','New York','London','Tokyo','Sydney'];

const StatPill = ({ label, value, unit, icon:Icon, color='#3b82f6' }) => (
  <div className="surface2 rounded-xl p-3 flex flex-col items-center justify-center gap-2 text-center border border-transparent hover:border-blue-500/20 transition-colors flex-1 min-w-[90px] max-w-[140px]">
    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background:`${color}15` }}>
      <Icon size={15} style={{ color }}/>
    </div>
    <div className="flex flex-col items-center">
      <p className="text-[10px] t3 font-semibold uppercase tracking-wider mb-1">{label}</p>
      <p className="font-mono font-bold text-[15px] t1 leading-none">{typeof value === 'number' ? Number(value.toFixed(1)) : (value ?? '--')}<span className="text-[10px] t3 ml-0.5 font-normal">{unit}</span></p>
    </div>
  </div>
);

export default function Dashboard() {
  const dispatch = useDispatch();
  const { current, dashboard, dashLoading, favourites, loading } = useSelector(s => s.air);

  useEffect(() => {
    const cities = favourites.length ? favourites.slice(0,6) : DEFAULT_CITIES;
    dispatch(fetchDashboard(cities));
    if (!current) dispatch(fetchCityAQI('Delhi'));
    const iv = setInterval(() => dispatch(fetchDashboard(cities)), 30000);
    return () => clearInterval(iv);
  }, [favourites, dispatch]);

  const globalAvg = useMemo(() => {
    if (!dashboard.length) return null;
    return Math.round(dashboard.reduce((s,c)=>s+c.aqi,0)/dashboard.length);
  }, [dashboard]);

  const cat = getAQICategory(current?.aqi);

  return (
    <div className="animate-fade-in space-y-5">

      {/* Hero - current city */}
      {current && (
        <div className="card p-5 sm:p-6" style={{ background:`linear-gradient(135deg, var(--surface) 0%, ${cat.color}08 100%)` }}>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <AQIGauge aqi={current.aqi} size={160}/>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <MapPin size={14} className="t3"/>
                <h2 className="font-display font-bold text-xl t1" style={{ fontWeight:700 }}>{current.city}</h2>
                <span className="text-xs t3">· {current.country}</span>
              </div>
              <p className="text-sm t2 mb-3">{cat.advice}</p>

              {/* Weather extras */}
              <div className="flex flex-wrap gap-2 sm:gap-3 justify-center sm:justify-start mt-4 max-w-full">
                {current.pollutants?.t != null && <StatPill label="Temp" value={current.pollutants.t} unit="°C" icon={Thermometer} color="#f97316"/>}
                {current.pollutants?.h != null && <StatPill label="Humidity" value={current.pollutants.h} unit="%" icon={Droplets} color="#3b82f6"/>}
                {current.pollutants?.p != null && <StatPill label="Pressure" value={current.pollutants.p} unit="hPa" icon={Gauge} color="#8b5cf6"/>}
              </div>

              <p className="text-2xs t3 mt-3">Updated: {current.updatedAt}
                {current.source==='demo'&&<span className="ml-2 px-1.5 py-0.5 rounded text-2xs font-semibold" style={{background:'rgba(234,179,8,0.15)',color:'#eab308'}}>DEMO MODE</span>}
              </p>
            </div>

            {/* Quick links */}
            <div className="flex flex-col gap-2 shrink-0">
              <Link to={`/city/${encodeURIComponent(current.city)}`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
                style={{ background:'#3b82f6' }}>
                Full Report <ArrowRight size={13}/>
              </Link>
              <button onClick={()=>dispatch(fetchCityAQI(current.city))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--text-2)' }}>
                <RefreshCw size={13} className={loading?'animate-spin':''}/> Refresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Charts row */}
      {current && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-4">
            <h3 className="text-sm font-semibold t2 mb-3">Pollutant Breakdown</h3>
            <PollutantChart pollutants={current.pollutants}/>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-semibold t2 mb-3">7-Day AQI Forecast</h3>
            <HistoryChart history={current.history}/>
          </div>
        </div>
      )}

      {/* Global avg banner */}
      {globalAvg && (
        <div className="card p-4 flex items-center gap-4">
          <Wind size={18} className="text-blue-400 shrink-0"/>
          <div className="flex-1">
            <p className="text-sm font-semibold t1">Average AQI across your tracked cities</p>
            <p className="text-xs t3">Based on {dashboard.length} cities</p>
          </div>
          <div className="text-right">
            <span className="font-display font-bold text-2xl" style={{ color:getAQICategory(globalAvg).color, fontWeight:800 }}>{globalAvg}</span>
            <p className="text-xs" style={{ color:getAQICategory(globalAvg).color }}>{getAQICategory(globalAvg).label}</p>
          </div>
        </div>
      )}

      {/* Favourites grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm t1">Tracked Cities</h2>
          <Link to="/explore" className="text-xs font-medium text-blue-500 flex items-center gap-0.5 hover:gap-1 transition-all">
            Explore all <ArrowRight size={11}/>
          </Link>
        </div>
        {dashLoading ? <DashSkeleton/> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dashboard.map(c => {
              const cc = getAQICategory(c.aqi);
              return (
                <Link key={c.city} to={`/city/${encodeURIComponent(c.city)}`}
                  className="card p-4 flex items-center gap-3 hover:border-blue-500/30 transition-all"
                  style={{ textDecoration:'none' }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background:`${cc.color}15`, border:`1px solid ${cc.color}25` }}>
                    <span className="text-lg">{cc.emoji}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm t1 truncate">{c.city}</p>
                    <p className="text-2xs" style={{ color:cc.color }}>{cc.label}</p>
                  </div>
                  <span className="font-display font-bold text-xl shrink-0" style={{ color:cc.color, fontWeight:800 }}>{c.aqi}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
