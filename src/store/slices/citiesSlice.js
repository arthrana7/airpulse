import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { airAPI } from '../../services/airAPI';

export const fetchAllCities = createAsyncThunk('cities/fetchAll',
  ({page,limit,search,sortBy,filterCategory})=>airAPI.getAllCities(page,limit,search,sortBy,filterCategory)
);

const citiesSlice = createSlice({
  name:'cities',
  initialState:{
    list:[], total:0, pages:0, page:1, loading:false,
    search:'', sortBy:'aqi', filterCategory:'all',
  },
  reducers:{
    setSearch:(s,a)=>{ s.search=a.payload; s.page=1; },
    setSortBy:(s,a)=>{ s.sortBy=a.payload; },
    setFilterCategory:(s,a)=>{ s.filterCategory=a.payload; s.page=1; },
    setPage:(s,a)=>{ s.page=a.payload; },
  },
  extraReducers:(b)=>{
    b.addCase(fetchAllCities.pending,  (s)=>{ s.loading=true; })
     .addCase(fetchAllCities.fulfilled,(s,a)=>{ s.loading=false; s.list=a.payload.cities; s.total=a.payload.total; s.pages=a.payload.pages; })
     .addCase(fetchAllCities.rejected, (s)=>{ s.loading=false; });
  },
});
export const { setSearch, setSortBy, setFilterCategory, setPage } = citiesSlice.actions;
export default citiesSlice.reducer;
