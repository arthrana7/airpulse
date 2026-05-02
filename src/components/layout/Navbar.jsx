import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../store/slices/uiSlice';
import { fetchCityAQI, addHistory, addFavourite, removeFavourite } from '../../store/slices/airSlice';
import { airAPI } from '../../services/airAPI';
import { useDebounce } from '../../hooks/useDebounce';
import { Sun, Moon, Wind, Search, MapPin, LayoutDashboard, Globe, Star, BarChart2, X } from 'lucide-react';

const NAV = [
  { to:'/',          icon:LayoutDashboard, label:'Dashboard' },
  { to:'/explore',   icon:Globe,           label:'Explore'   },
  { to:'/favourites',icon:Star,            label:'Favourites'},
  { to:'/compare',   icon:BarChart2,       label:'Compare'   },
];

export default function Navbar() {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const loc        = useLocation();
  const { theme }  = useSelector(s=>s.ui);
  const { searchHistory, favourites } = useSelector(s=>s.air);

  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState([]);
  const [open,     setOpen]     = useState(false);
  const [locating, setLocating] = useState(false);
  const debounced = useDebounce(query, 350);
  const inputRef  = useRef();

  /* autocomplete search */
  useEffect(()=>{
    if(debounced.length < 2){ setResults([]); return; }
    airAPI.searchCities(debounced).then(r=>{ setResults(r); setOpen(true); }).catch(()=>{});
  },[debounced]);

  const handleSelect = (suggestion) => {
    const isObj = typeof suggestion === 'object';
    const queryId = isObj ? (suggestion.uid ? `@${suggestion.uid}` : suggestion.station?.name?.split(',')[0]) : suggestion;
    const label = isObj ? (suggestion.station?.name?.split(',')[0] || suggestion.uid) : suggestion;
    
    dispatch(fetchCityAQI(queryId));
    dispatch(addHistory({ id: queryId, label }));
    setQuery(''); setOpen(false); setResults([]);
    navigate('/');
  };

  const handleGPS = () => {
    if(!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({coords})=>{ dispatch({ type:'air/fetchCoords/pending' }); import('../../store/slices/airSlice').then(m=>dispatch(m.fetchByCoords({lat:coords.latitude,lon:coords.longitude}))); setLocating(false); navigate('/'); },
      ()=>setLocating(false)
    );
  };

  return (
    <header style={{ background:'var(--surface)', borderBottom:'1px solid var(--border)' }}
      className="fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 mr-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center" style={{ boxShadow:'0 2px 8px rgba(59,130,246,0.4)' }}>
            <Wind size={14} className="text-white" />
          </div>
          <span className="font-display font-bold text-base hidden sm:block" style={{ color:'var(--text-1)', fontWeight:700 }}>
            Air<span className="text-blue-500">Pulse</span>
          </span>
        </Link>

        {/* Search bar */}
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 t3 pointer-events-none" />
          <input
            ref={inputRef}
            className="inp pl-9 pr-8 text-sm h-9"
            placeholder="Search any city…"
            value={query}
            onChange={e=>{ setQuery(e.target.value); if(!e.target.value) setOpen(false); }}
            onFocus={()=>{ if(query.length>=2||searchHistory.length) setOpen(true); }}
            onKeyDown={e=>{ if(e.key==='Enter'&&query) handleSelect(query); if(e.key==='Escape') setOpen(false); }}
          />
          {query && <button className="absolute right-2.5 top-1/2 -translate-y-1/2 t3 hover:t2" onClick={()=>{ setQuery(''); setOpen(false); }}><X size={13}/></button>}

          {/* Dropdown */}
          {open && (
            <div className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-y-auto max-h-64 animate-pop"
              style={{ background:'var(--surface)', border:'1px solid var(--border-strong)', boxShadow:'var(--shadow-lg)', zIndex:100 }}>
              {results.length>0 ? (
                results.map((r,i)=>{
                  const queryId = r.uid ? `@${r.uid}` : r.station?.name?.split(',')[0];
                  const isFav = favourites.includes(queryId);
                  return (
                    <div key={i} className="w-full flex items-center gap-2 px-3 py-1 transition-colors hover:bg-blue-500/10">
                      <button onClick={()=>handleSelect(r)} className="flex-1 flex items-center gap-3 text-left text-sm min-w-0 py-1.5">
                        <MapPin size={13} className="text-blue-400 shrink-0"/>
                        <span className="t1 truncate">{r.station?.name}</span>
                        {r.aqi>0&&<span className="ml-auto font-mono text-xs shrink-0 mr-1" style={{color:r.aqi<=100?'#22c55e':r.aqi<=200?'#f97316':'#ef4444'}}>{r.aqi}</span>}
                      </button>
                      <button 
                        onClick={(e)=>{ 
                          e.stopPropagation(); 
                          isFav ? dispatch(removeFavourite(queryId)) : dispatch(addFavourite(queryId)); 
                        }}
                        title={isFav ? "Remove from Tracked Cities" : "Add to Tracked Cities"}
                        className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0">
                        <Star size={14} className={isFav ? "text-amber-500" : "t3"} fill={isFav ? "currentColor" : "none"} />
                      </button>
                    </div>
                  );
                })
              ) : searchHistory.length>0 && !query ? (
                <div>
                  <div className="px-4 py-2 text-2xs font-semibold uppercase tracking-widest t3">Recent</div>
                  {searchHistory.map((h, i)=>{
                    const hid = typeof h === 'string' ? h : h.id;
                    const hlabel = typeof h === 'string' ? h : h.label;
                    return (
                      <button key={i} onClick={() => {
                        dispatch(fetchCityAQI(hid));
                        dispatch(addHistory({ id: hid, label: hlabel }));
                        setQuery(''); setOpen(false); setResults([]);
                        navigate('/');
                      }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-blue-500/10">
                        <Search size={13} className="t3 shrink-0"/><span className="t2">{hlabel}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-3 text-sm t3">No results for "{query}"</div>
              )}
            </div>
          )}
        </div>

        {/* GPS */}
        <button onClick={handleGPS} title="Use my location"
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80 shrink-0"
          style={{ background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.2)', color:'#3b82f6' }}>
          {locating ? <div className="w-3.5 h-3.5 rounded-full border-2 border-blue-300 border-t-blue-500 animate-spin"/> : <MapPin size={14}/>}
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0.5 ml-2">
          {NAV.map(({to,icon:Icon,label})=>{
            const active = loc.pathname===to;
            return (
              <Link key={to} to={to}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all duration-150"
                style={{ color:active?'#3b82f6':'var(--text-2)', background:active?'rgba(59,130,246,0.1)':'transparent', fontWeight:active?600:400 }}>
                <Icon size={14}/>{label}
              </Link>
            );
          })}
        </nav>

        {/* Theme toggle */}
        <button onClick={()=>dispatch(toggleTheme())}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80 shrink-0 ml-auto lg:ml-2"
          style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--text-2)' }}>
          {theme==='dark'?<Sun size={14}/>:<Moon size={14}/>}
        </button>
      </div>

      {/* Mobile nav */}
      <div className="lg:hidden flex items-center justify-around px-2 pb-1.5 pt-1" style={{ borderTop:'1px solid var(--border)' }}>
        {NAV.map(({to,icon:Icon,label})=>{
          const active=loc.pathname===to;
          return (
            <Link key={to} to={to} className="flex flex-col items-center gap-0.5 px-3 py-1"
              style={{ color:active?'#3b82f6':'var(--text-3)' }}>
              <Icon size={16}/><span className="text-2xs">{label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
