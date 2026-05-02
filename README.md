# 🌬️ AirPulse — City Air Quality Monitor

> Capstone Project | Domain: Environment & Sustainability | Stack: React + Vite + Redux Toolkit + Recharts + Tailwind CSS

---

## 🌍 Live API — Where to Get Your Free Key

**Primary API: WAQI (World Air Quality Index)**

```
API Docs:    https://aqicn.org/api/
Token Page:  https://aqicn.org/data-platform/token/
```

**How to get it (takes 30 seconds):**
1. Go to → https://aqicn.org/data-platform/token/
2. Enter your email address
3. Check your inbox — token arrives instantly
4. No credit card. No approval process. Completely free.

**Set it up:**
```bash
cp .env.example .env
# Edit .env and paste your token:
VITE_WAQI_TOKEN=your_token_here
```

**Without a token:** The app runs in DEMO MODE automatically — fully functional with realistic mock data for 20 world cities.

---

## 🔗 Backup / Alternative Free APIs

| API | URL | Free Tier |
|-----|-----|-----------|
| OpenWeatherMap Air Pollution | https://openweathermap.org/api/air-pollution | 60 calls/min |
| IQAir AirVisual | https://www.iqair.com/air-pollution-data-api | 10,000 calls/month |
| EPA AirNow (USA only) | https://docs.airnowapi.org/ | Unlimited (government) |
| Ambee | https://www.getambee.com/ | 100 calls/day free |

---

## 📄 Capstone Requirements Coverage

| Requirement | Implementation |
|---|---|
| **Domain** | Environment & Sustainability |
| **Public API** | WAQI (aqicn.org) — real-time AQI + pollutant data |
| **React (Vite)** | Vite 6 + React 19 |
| **State Management** | Redux Toolkit — 3 slices: air, cities, ui |
| **React Router** | 5 routes, all lazy-loaded with Suspense |
| **API Integration** | Axios + async thunks, search autocomplete, GPS fetch |
| **Styling** | Tailwind CSS v3 + CSS custom properties (dark/light) |
| **Pagination** | Explore page — 9 cities per page |
| **Search + Filter + Sort** | Debounced city search (400ms), AQI category filter, 3 sort modes |
| **Dark/Light Mode** | CSS variable theme system, Sun/Moon toggle, localStorage persist |
| **Debounced API calls** | useDebounce hook on all search inputs |
| **Error Boundary** | Class-based ErrorBoundary on all routes |
| **Memoization** | useMemo on filter/sort, memo() on CityCard |
| **Dashboard with Charts** | Area, Bar, Radar, Donut charts via Recharts |
| **Real-time Refresh** | 30s auto-polling on dashboard, manual refresh buttons |
| **CRUD** | Add/remove favourite cities, search history, GPS location |

---

## 🚀 Getting Started

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # production build
npm run preview  # preview production
```

---

## 🗂️ Project Structure

```
src/
├── components/
│   ├── charts/
│   │   ├── AQIGauge.jsx        # SVG arc gauge with animated fill
│   │   ├── HistoryChart.jsx    # 7-day AQI area chart
│   │   └── PollutantChart.jsx  # Coloured bar chart per pollutant
│   ├── layout/
│   │   └── Navbar.jsx          # Search autocomplete, GPS, theme toggle
│   └── ui/
│       ├── CityCard.jsx        # City AQI card (memoized)
│       ├── ErrorBoundary.jsx   # Class-based error boundary
│       └── Skeleton.jsx        # Loading skeleton components
├── hooks/
│   └── useDebounce.js          # 400ms debounce
├── pages/
│   ├── Dashboard.jsx           # Overview, current city, tracked cities
│   ├── Explore.jsx             # All cities: search/filter/sort/pagination
│   ├── CityDetail.jsx          # Full AQI report, pollutants, forecast
│   ├── Favourites.jsx          # Saved cities
│   └── Compare.jsx             # Side-by-side chart comparison + radar
├── services/
│   └── airAPI.js               # WAQI API wrapper + demo fallback
├── store/
│   ├── index.js
│   └── slices/
│       ├── airSlice.js         # Current city, dashboard, favourites
│       ├── citiesSlice.js      # Explore pagination/filter/sort state
│       └── uiSlice.js          # Theme toggle
└── utils/
    └── helpers.js
```

---

## 🌐 Deployment

```bash
# Vercel (recommended)
npm i -g vercel && vercel --prod

# Netlify — drag dist/ folder after:
npm run build
```

**Important:** Set `VITE_WAQI_TOKEN` as an environment variable in your deployment platform.

---

## 📊 AQI Scale

| AQI | Category | Colour |
|-----|----------|--------|
| 0–50 | Good | 🟢 Green |
| 51–100 | Moderate | 🟡 Yellow |
| 101–150 | Unhealthy for Sensitive Groups | 🟠 Orange |
| 151–200 | Unhealthy | 🔴 Red |
| 201–300 | Very Unhealthy | 🟣 Purple |
| 300+ | Hazardous | 🟤 Maroon |

---

*Built for Capstone Project — Environment & Sustainability Domain — React/Vite Stack*
