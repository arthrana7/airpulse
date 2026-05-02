import { createSlice } from '@reduxjs/toolkit';
const t = localStorage.getItem('ap_theme') || 'dark';
if (t==='dark') document.documentElement.classList.add('dark');

export const uiSlice = createSlice({
  name:'ui',
  initialState:{ theme:t, sidebarOpen:false },
  reducers:{
    toggleTheme:(s)=>{
      s.theme = s.theme==='dark'?'light':'dark';
      localStorage.setItem('ap_theme', s.theme);
      if(s.theme==='dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    },
  },
});
export const { toggleTheme } = uiSlice.actions;
export default uiSlice.reducer;
