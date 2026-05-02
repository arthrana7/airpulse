import { useState, useEffect } from 'react';
export function useDebounce(val, delay=400){
  const [dv, setDv]=useState(val);
  useEffect(()=>{ const t=setTimeout(()=>setDv(val),delay); return ()=>clearTimeout(t); },[val,delay]);
  return dv;
}
