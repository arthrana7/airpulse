import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addFavourite, removeFavourite } from '../../store/slices/airSlice';
import { getAQICategory } from '../../services/airAPI';
import { Star, Wind, MapPin } from 'lucide-react';
import { aqiWidth } from '../../utils/helpers';

const CityCard = memo(({ city }) => {
  const dispatch = useDispatch();
  const { favourites } = useSelector(s => s.air);
  const isFav = favourites.includes(city.city);
  const cat   = getAQICategory(city.aqi);

  const toggle = (e) => {
    e.preventDefault();
    if (isFav) dispatch(removeFavourite(city.city));
    else       dispatch(addFavourite(city.city));
  };

  return (
    <Link to={`/city/${encodeURIComponent(city.city)}`}
      className="card p-4 block animate-slide-up hover:border-blue-500/30 transition-all"
      style={{ textDecoration:'none' }}>

      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background:`${cat.color}15`, border:`1px solid ${cat.color}25` }}>
            <Wind size={16} style={{ color:cat.color }}/>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm t1 truncate">{city.city}</h3>
            <p className="text-2xs t3 flex items-center gap-0.5 mt-0.5">
              <MapPin size={9}/>{city.country || city.station?.split(' ').slice(-1)}
            </p>
          </div>
        </div>
        <button onClick={toggle} className="p-1 rounded-lg transition-all hover:scale-110 shrink-0"
          style={{ color: isFav ? '#f59e0b' : 'var(--text-3)' }}>
          <Star size={15} fill={isFav?'#f59e0b':'none'}/>
        </button>
      </div>

      {/* AQI big number */}
      <div className="flex items-end justify-between mb-2.5">
        <div>
          <span className="font-display font-bold text-3xl" style={{ color:cat.color, fontWeight:800, lineHeight:1 }}>{city.aqi}</span>
          <span className="text-xs t3 ml-1 font-mono">AQI</span>
        </div>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{ background:`${cat.color}15`, color:cat.color }}>
          {cat.emoji} {cat.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="gauge-track mb-2">
        <div className="gauge-fill" style={{ width:`${aqiWidth(city.aqi)}%`, background:`linear-gradient(90deg,${cat.color}90,${cat.color})` }}/>
      </div>

      {/* Dominant pollutant */}
      {city.dominantPol && (
        <p className="text-2xs t3">
          Dominant: <span className="font-mono" style={{ color:cat.color }}>{city.dominantPol.toUpperCase()}</span>
        </p>
      )}
    </Link>
  );
});

CityCard.displayName = 'CityCard';
export default CityCard;
