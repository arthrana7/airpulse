import axios from 'axios';

// ─────────────────────────────────────────────────────────────────────────────
//  API KEY SETUP
//  1. Go to https://aqicn.org/data-platform/token/
//  2. Enter your email → receive free token instantly
//  3. Paste it in your .env file as: VITE_WAQI_TOKEN=your_token_here
//  4. The app works in DEMO MODE if no key is set (uses realistic mock data)
// ─────────────────────────────────────────────────────────────────────────────

const TOKEN   = import.meta.env.VITE_WAQI_TOKEN || 'demo';
const BASE    = 'https://api.waqi.info';
const GEO_BASE= 'https://nominatim.openstreetmap.org'; // free geocoding

// ── AQI helpers ──────────────────────────────────────────────────────────────
export const getAQICategory = (aqi) => {
  if (aqi === null || aqi === undefined) return { label:'Unknown', color:'#94a3b8', cls:'', emoji:'❓', advice:'No data available.' };
  if (aqi <= 50)  return { label:'Good',            color:'#22c55e', cls:'aqi-good',      emoji:'😊', advice:'Air quality is satisfactory. Enjoy outdoor activities.' };
  if (aqi <= 100) return { label:'Moderate',         color:'#eab308', cls:'aqi-moderate',  emoji:'😐', advice:'Acceptable quality. Sensitive individuals should limit prolonged outdoor exertion.' };
  if (aqi <= 150) return { label:'Unhealthy for SG', color:'#f97316', cls:'aqi-usg',       emoji:'😷', advice:'Members of sensitive groups may experience health effects.' };
  if (aqi <= 200) return { label:'Unhealthy',        color:'#ef4444', cls:'aqi-unhealthy', emoji:'🤢', advice:'Everyone may begin to experience health effects.' };
  if (aqi <= 300) return { label:'Very Unhealthy',   color:'#a855f7', cls:'aqi-very',      emoji:'😨', advice:'Health warnings. Everyone should avoid prolonged outdoor activity.' };
  return              { label:'Hazardous',           color:'#991b1b', cls:'aqi-hazardous', emoji:'☠️', advice:'Health alert: everyone may experience more serious health effects. Stay indoors.' };
};

export const getPollutantLabel = (key) => ({
  pm25:'PM₂.₅', pm10:'PM₁₀', o3:'Ozone (O₃)', no2:'NO₂',
  so2:'SO₂', co:'CO', t:'Temp (°C)', h:'Humidity (%)', p:'Pressure (hPa)',
}[key] || key.toUpperCase());

// ── Mock data for demo/offline ────────────────────────────────────────────────
const DEMO_CITIES = [
  { city:'Delhi',       country:'India',       aqi:178, lat:28.6,  lon:77.2  },
  { city:'Mumbai',      country:'India',       aqi:112, lat:19.1,  lon:72.9  },
  { city:'New York',    country:'USA',         aqi:42,  lat:40.7,  lon:-74.0 },
  { city:'London',      country:'UK',          aqi:65,  lat:51.5,  lon:-0.1  },
  { city:'Beijing',     country:'China',       aqi:155, lat:39.9,  lon:116.4 },
  { city:'Paris',       country:'France',      aqi:58,  lat:48.9,  lon:2.3   },
  { city:'Tokyo',       country:'Japan',       aqi:45,  lat:35.7,  lon:139.7 },
  { city:'Sydney',      country:'Australia',   aqi:30,  lat:-33.9, lon:151.2 },
  { city:'Dubai',       country:'UAE',         aqi:89,  lat:25.2,  lon:55.3  },
  { city:'São Paulo',   country:'Brazil',      aqi:98,  lat:-23.5, lon:-46.6 },
  { city:'Cairo',       country:'Egypt',       aqi:162, lat:30.0,  lon:31.2  },
  { city:'Los Angeles', country:'USA',         aqi:73,  lat:34.1,  lon:-118.2},
  { city:'Toronto',     country:'Canada',      aqi:38,  lat:43.7,  lon:-79.4 },
  { city:'Singapore',   country:'Singapore',   aqi:55,  lat:1.3,   lon:103.8 },
  { city:'Jakarta',     country:'Indonesia',   aqi:141, lat:-6.2,  lon:106.8 },
  { city:'Seoul',       country:'South Korea', aqi:87,  lat:37.6,  lon:127.0 },
  { city:'Kolkata',     country:'India',       aqi:190, lat:22.6,  lon:88.4  },
  { city:'Mexico City', country:'Mexico',      aqi:104, lat:19.4,  lon:-99.1 },
  { city:'Lagos',       country:'Nigeria',     aqi:130, lat:6.5,   lon:3.4   },
  { city:'Berlin',      country:'Germany',     aqi:47,  lat:52.5,  lon:13.4  },
];

const randomPollutants = (aqi) => {
  const f = (base, r) => +(base + (Math.random()-0.5)*r).toFixed(1);
  return {
    pm25: f(aqi*0.6,  20),
    pm10: f(aqi*0.8,  25),
    o3:   f(aqi*0.4,  15),
    no2:  f(aqi*0.3,  10),
    so2:  f(aqi*0.1,   5),
    co:   f(aqi*0.05,  2),
  };
};

const randomHistory = (baseAqi, days=7) =>
  Array.from({length:days},(_, i)=>{
    const d = new Date(); d.setDate(d.getDate()-(days-1-i));
    return {
      date: d.toLocaleDateString('en-US',{month:'short',day:'numeric'}),
      aqi: Math.max(5, Math.round(baseAqi + (Math.random()-0.5)*40)),
    };
  });

const buildDemoStation = (c) => ({
  city:        c.city,
  country:     c.country,
  aqi:         c.aqi,
  lat:         c.lat,
  lon:         c.lon,
  station:     `${c.city} Central Monitoring Station`,
  updatedAt:   new Date(Date.now() - Math.random()*3600000).toLocaleTimeString(),
  pollutants:  randomPollutants(c.aqi),
  history:     randomHistory(c.aqi),
  dominantPol: 'pm25',
  source:      'demo',
});

// ── Actual API calls (WAQI) ───────────────────────────────────────────────────
const parseStation = (data) => {
  if (!data || data.status !== 'ok') return null;
  const d = data.data;
  const getPol = (key) => d.iaqi?.[key]?.v ?? null;
  return {
    city:       d.city?.name || 'Unknown',
    country:    '',
    aqi:        typeof d.aqi === 'number' ? d.aqi : parseInt(d.aqi),
    lat:        d.city?.geo?.[0],
    lon:        d.city?.geo?.[1],
    station:    d.city?.name,
    updatedAt:  d.time?.s || new Date().toLocaleTimeString(),
    dominantPol:d.dominentpol || 'pm25',
    pollutants: {
      pm25: getPol('pm25'),
      pm10: getPol('pm10'),
      o3:   getPol('o3'),
      no2:  getPol('no2'),
      so2:  getPol('so2'),
      co:   getPol('co'),
      t:    getPol('t'),
      h:    getPol('h'),
      p:    getPol('p'),
    },
    history: d.forecast?.daily?.pm25?.map((f,i)=>({ date:f.day?.slice(5), aqi:f.avg })) || randomHistory(d.aqi),
    source: 'live',
  };
};

// ── Public API functions ──────────────────────────────────────────────────────
export const airAPI = {

  /** Fetch AQI for a city name */
  async fetchCity(cityName) {
    if (TOKEN === 'demo') {
      await delay(500 + Math.random()*400);
      const found = DEMO_CITIES.find(c => c.city.toLowerCase() === cityName.toLowerCase());
      if (found) return buildDemoStation(found);
      // Return a random city with the searched name
      const base = DEMO_CITIES[Math.floor(Math.random()*DEMO_CITIES.length)];
      return buildDemoStation({ ...base, city: cityName });
    }
    const res = await axios.get(`${BASE}/feed/${encodeURIComponent(cityName)}/`, { params:{ token:TOKEN } });
    return parseStation(res.data);
  },

  /** Fetch AQI for user's current GPS location */
  async fetchByCoords(lat, lon) {
    if (TOKEN === 'demo') {
      await delay(600);
      return buildDemoStation(DEMO_CITIES[0]);
    }
    const res = await axios.get(`${BASE}/feed/geo:${lat};${lon}/`, { params:{ token:TOKEN } });
    return parseStation(res.data);
  },

  /** Search cities for autocomplete (WAQI search endpoint) */
  async searchCities(query) {
    if (TOKEN === 'demo') {
      await delay(250);
      return DEMO_CITIES.filter(c =>
        c.city.toLowerCase().includes(query.toLowerCase()) ||
        c.country.toLowerCase().includes(query.toLowerCase())
      ).slice(0,6).map(c => ({ uid:c.city, aqi:c.aqi, station:{ name:`${c.city}, ${c.country}`, geo:[c.lat,c.lon] } }));
    }
    const res = await axios.get(`${BASE}/search/`, { params:{ token:TOKEN, keyword:query } });
    return res.data?.data || [];
  },

  /** Fetch multiple cities for the compare/dashboard view */
  async fetchMultipleCities(cities) {
    await delay(300);
    if (TOKEN === 'demo') {
      return DEMO_CITIES.filter(c => cities.includes(c.city)).map(buildDemoStation);
    }
    const results = await Promise.allSettled(cities.map(c => airAPI.fetchCity(c)));
    return results.filter(r=>r.status==='fulfilled' && r.value).map(r=>r.value);
  },

  /** Get all demo cities list (for the Cities Explorer page) */
  async getAllCities(page=1, limit=9, search='', sortBy='aqi', filterCategory='all') {
    await delay(400);
    let list = DEMO_CITIES.map(buildDemoStation);
    if (search) list = list.filter(c=>c.city.toLowerCase().includes(search.toLowerCase()) || c.country.toLowerCase().includes(search.toLowerCase()));
    const cat = filterCategory;
    if (cat !== 'all') {
      list = list.filter(c => {
        const aqi = c.aqi;
        if (cat==='good')      return aqi <= 50;
        if (cat==='moderate')  return aqi > 50  && aqi <= 100;
        if (cat==='unhealthy') return aqi > 100 && aqi <= 200;
        if (cat==='hazardous') return aqi > 200;
        return true;
      });
    }
    if (sortBy==='aqi-asc')  list.sort((a,b)=>a.aqi-b.aqi);
    else if (sortBy==='aqi') list.sort((a,b)=>b.aqi-a.aqi);
    else if (sortBy==='name') list.sort((a,b)=>a.city.localeCompare(b.city));
    const total = list.length;
    return { cities: list.slice((page-1)*limit, page*limit), total, pages: Math.ceil(total/limit) };
  },
};

const delay = ms => new Promise(r=>setTimeout(r,ms));
