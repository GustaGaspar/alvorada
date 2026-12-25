import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { hoje } from '@/lib/datas';

/** a data de hoje, que vira sozinha à meia-noite */
export function useHoje() {
  const [h, setH] = useState(hoje);
  useEffect(() => {
    const ver = () => setH(hoje());
    const t = setInterval(ver, 30000);
    const s = AppState.addEventListener('change', ver);
    return () => { clearInterval(t); s.remove(); };
  }, []);
  return h;
}
