import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import Navbar from './components/layout/Navbar';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { Wind } from 'lucide-react';

const Dashboard  = lazy(()=>import('./pages/Dashboard'));
const Explore    = lazy(()=>import('./pages/Explore'));
const CityDetail = lazy(()=>import('./pages/CityDetail'));
const Favourites = lazy(()=>import('./pages/Favourites'));
const Compare    = lazy(()=>import('./pages/Compare'));

const Loader = () => (
  <div className="flex items-center justify-center min-h-64 pt-16">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-full border-2 border-blue-200 border-t-blue-500 animate-spin"/>
      <p className="text-xs t3">Loading...</p>
    </div>
  </div>
);

function AppContent() {
  return (
    <div style={{ minHeight:'100vh' }}>
      <Navbar/>
      <main className="max-w-6xl mx-auto px-4 pb-10" style={{ paddingTop:'76px' }}>
        <ErrorBoundary>
          <Suspense fallback={<Loader/>}>
            <Routes>
              <Route path="/"                 element={<Dashboard/>}/>
              <Route path="/explore"          element={<Explore/>}/>
              <Route path="/city/:cityName"   element={<CityDetail/>}/>
              <Route path="/favourites"       element={<Favourites/>}/>
              <Route path="/compare"          element={<Compare/>}/>
              <Route path="*" element={
                <div className="flex flex-col items-center justify-center min-h-64 pt-10">
                  <p className="font-bold text-5xl t3 mb-2">404</p>
                  <p className="text-sm t3">Page not found</p>
                </div>
              }/>
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent/>
      </BrowserRouter>
    </Provider>
  );
}
