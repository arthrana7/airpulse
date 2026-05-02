import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllCities, setSearch, setSortBy, setFilterCategory, setPage } from '../store/slices/citiesSlice';
import { useDebounce } from '../hooks/useDebounce';
import CityCard from '../components/ui/CityCard';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

const FILTERS = [
  { value:'all',       label:'All'         },
  { value:'good',      label:'Good (≤50)'  },
  { value:'moderate',  label:'Moderate'    },
  { value:'unhealthy', label:'Unhealthy'   },
  { value:'hazardous', label:'Hazardous'   },
];
const SORTS = [
  { value:'aqi',     label:'Worst AQI first' },
  { value:'aqi-asc', label:'Best AQI first'  },
  { value:'name',    label:'City name A–Z'   },
];

export default function Explore() {
  const dispatch = useDispatch();
  const { list, total, pages, page, loading, search, sortBy, filterCategory } = useSelector(s => s.cities);
  const [localSearch, setLocalSearch] = useState(search);
  const debounced = useDebounce(localSearch, 400);

  const load = useCallback(()=>{
    dispatch(fetchAllCities({ page, limit:9, search:debounced, sortBy, filterCategory }));
  },[dispatch, page, debounced, sortBy, filterCategory]);

  useEffect(()=>{ dispatch(setSearch(debounced)); },[debounced]);
  useEffect(()=>{ load(); },[load]);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-5">
        <h1 className="font-display font-bold text-xl t1 mb-0.5" style={{ fontWeight:700 }}>Explore Cities</h1>
        <p className="text-sm t3">{total} cities tracked · real-time air quality data</p>
      </div>

      {/* Search + filters */}
      <div className="card p-3 mb-5 space-y-2.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 t3 pointer-events-none"/>
            <input className="inp px-3 pl-9 text-sm h-9"
              placeholder="Search city or country…"
              value={localSearch}
              onChange={e=>{ setLocalSearch(e.target.value); dispatch(setPage(1)); }}/>
          </div>
          <select className="inp text-sm h-9 w-auto px-3" value={sortBy}
            onChange={e=>dispatch(setSortBy(e.target.value))}>
            {SORTS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button onClick={load} className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:opacity-80 shrink-0"
            style={{ background:'var(--surface2)', border:'1px solid var(--border)', color:'var(--text-2)' }}>
            <RefreshCw size={13} className={loading?'animate-spin':''}/>
          </button>
        </div>

        {/* AQI filter pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <SlidersHorizontal size={12} className="t3 shrink-0"/>
          {FILTERS.map(f=>(
            <button key={f.value} onClick={()=>{ dispatch(setFilterCategory(f.value)); dispatch(setPage(1)); }}
              className="px-2.5 py-1 rounded-md text-xs font-medium transition-all"
              style={{
                background: filterCategory===f.value ? 'rgba(59,130,246,0.12)' : 'transparent',
                color:       filterCategory===f.value ? '#3b82f6' : 'var(--text-2)',
                border:      filterCategory===f.value ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
                fontWeight:  filterCategory===f.value ? 600 : 400,
              }}>{f.label}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
          {Array(9).fill(0).map((_,i)=><CardSkeleton key={i}/>)}
        </div>
      ) : list.length===0 ? (
        <div className="card p-10 text-center">
          <p className="text-2xl mb-2">🔍</p>
          <p className="font-semibold t1 text-sm mb-1">No cities found</p>
          <p className="text-xs t3">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
          {list.map(c=><CityCard key={c.city} city={c}/>)}
        </div>
      )}

      {/* Pagination */}
      {pages>1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={()=>dispatch(setPage(page-1))} disabled={page===1}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30"
            style={{ border:'1px solid var(--border-strong)', color:'var(--text-2)' }}>
            <ChevronLeft size={15}/>
          </button>
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>dispatch(setPage(p))}
              className="w-8 h-8 rounded-lg text-sm font-medium transition-all"
              style={{
                background:p===page?'#3b82f6':'transparent',
                color:p===page?'white':'var(--text-2)',
                border:p===page?'none':'1px solid var(--border-strong)',
                fontWeight:p===page?700:400,
              }}>{p}</button>
          ))}
          <button onClick={()=>dispatch(setPage(page+1))} disabled={page===pages}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30"
            style={{ border:'1px solid var(--border-strong)', color:'var(--text-2)' }}>
            <ChevronRight size={15}/>
          </button>
        </div>
      )}
    </div>
  );
}
