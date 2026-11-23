import { useEffect, useState } from 'react';
import {
  FxRates,
  fetchLiveFxRates,
  loadCachedFxRates,
} from '../utils/fxRates';

export function useLiveFxRates(): FxRates {
  const [fxRates, setFxRates] = useState<FxRates>(() => loadCachedFxRates());

  useEffect(() => {
    let cancelled = false;
    fetchLiveFxRates().then((next) => {
      if (!cancelled && next) {
        setFxRates(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return fxRates;
}
