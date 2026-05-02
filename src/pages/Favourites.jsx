import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard } from '../store/slices/airSlice';
import CityCard from '../components/ui/CityCard';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Link } from 'react-router-dom';
import { Star, Globe } from 'lucide-react';

export default function Favourites() {
  const dispatch = useDispatch();
  const { favourites, dashboard, dashLoading } = useSelector(s=>s.air);

  useEffect(()=>{
    if(favourites.length) dispatch(fetchDashboard(favourites));
  },[favourites]);

  const favData = dashboard.filter(c=>favourites.includes(c.city));

  if(!favourites.length) return (
    <div className="animate-fade-in flex flex-col items-center justify-center min-h-64 pt-10">
      <Star size={48} className="t3 mb-4"/>
      <h2 className="font-semibold t1 text-base mb-1">No saved cities</h2>
      <p className="text-sm t3 mb-4 text-center">Save cities from the Explore page to track them here</p>
      <Link to="/explore" className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 transition-colors">
        <Globe size={14}/> Browse Cities
      </Link>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div className="mb-5">
        <h1 className="font-display font-bold text-xl t1 mb-0.5" style={{ fontWeight:700 }}>Saved Cities</h1>
        <p className="text-sm t3">{favourites.length} cities saved</p>
      </div>
      {dashLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array(favourites.length||3).fill(0).map((_,i)=><CardSkeleton key={i}/>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {favData.map(c=><CityCard key={c.city} city={c}/>)}
        </div>
      )}
    </div>
  );
}
