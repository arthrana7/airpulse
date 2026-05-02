export const fmtTime = (str) => { try{ return new Date(str).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); }catch{ return str||'--'; } };
export const aqiWidth = (aqi) => Math.min(100, Math.round((aqi/300)*100));
