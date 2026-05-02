import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { airAPI } from '../../services/airAPI';

export const fetchCityAQI    = createAsyncThunk('air/fetchCity',    airAPI.fetchCity);
export const fetchByCoords   = createAsyncThunk('air/fetchCoords',  ({lat,lon})=>airAPI.fetchByCoords(lat,lon));
export const fetchDashboard  = createAsyncThunk('air/fetchDashboard', (cities)=>airAPI.fetchMultipleCities(cities));

const FAVOURITES_KEY = 'ap_favourites';
const saved = JSON.parse(localStorage.getItem(FAVOURITES_KEY)||'["Delhi","New York","London","Tokyo","Sydney"]');

const airSlice = createSlice({
  name:'air',
  initialState:{
    current: null,
    dashboard: [],
    favourites: saved,
    loading: false,
    dashLoading: false,
    error: null,
    searchHistory: JSON.parse(localStorage.getItem('ap_history')||'[]'),
  },
  reducers:{
    addFavourite:(s,a)=>{
      if(!s.favourites.includes(a.payload)){ s.favourites.push(a.payload); save(FAVOURITES_KEY,s.favourites); }
    },
    removeFavourite:(s,a)=>{
      s.favourites=s.favourites.filter(f=>f!==a.payload); save(FAVOURITES_KEY,s.favourites);
    },
    addHistory:(s,a)=>{
      const newEntry = typeof a.payload === 'string' ? { id: a.payload, label: a.payload } : a.payload;
      s.searchHistory=[newEntry,...s.searchHistory.filter(h=>{
        const hid = typeof h === 'string' ? h : h.id;
        return hid !== newEntry.id;
      })].slice(0,8);
      save('ap_history',s.searchHistory);
    },
    clearError:(s)=>{ s.error=null; },
  },
  extraReducers:(b)=>{
    b.addCase(fetchCityAQI.pending,  (s)=>{ s.loading=true; s.error=null; })
     .addCase(fetchCityAQI.fulfilled,(s,a)=>{ s.loading=false; s.current=a.payload; })
     .addCase(fetchCityAQI.rejected, (s,a)=>{ s.loading=false; s.error=a.error.message; })
     .addCase(fetchByCoords.pending,  (s)=>{ s.loading=true; s.error=null; })
     .addCase(fetchByCoords.fulfilled,(s,a)=>{ s.loading=false; s.current=a.payload; })
     .addCase(fetchByCoords.rejected, (s,a)=>{ s.loading=false; s.error=a.error.message; })
     .addCase(fetchDashboard.pending,  (s)=>{ s.dashLoading=true; })
     .addCase(fetchDashboard.fulfilled,(s,a)=>{ s.dashLoading=false; s.dashboard=a.payload; })
     .addCase(fetchDashboard.rejected, (s)=>{ s.dashLoading=false; });
  },
});

function save(key,val){ localStorage.setItem(key,JSON.stringify(val)); }
export const { addFavourite, removeFavourite, addHistory, clearError } = airSlice.actions;
export default airSlice.reducer;
