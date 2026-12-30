import { useState, useEffect } from 'react';
import { TideData } from '../types/tide';
import { useSSRData } from '../contexts/SSRDataContext';
import { PeriodKey } from '../utils/period';
import { loadTideData } from '../utils/tideData';

interface UseTideDataReturn {
  data: TideData | null;
  isLoading: boolean;
  error: string | null;
}

export function useTideData(period: PeriodKey): UseTideDataReturn {
  // Verifica se há dados pré-carregados do SSR
  const { initialData } = useSSRData();
  const ssrData = initialData.get(period);

  const [data, setData] = useState<TideData | null>(ssrData || null);
  const [isLoading, setIsLoading] = useState(!ssrData);
  const [error, setError] = useState<string | null>(null);
  const [loadedPeriod, setLoadedPeriod] = useState<PeriodKey | null>(ssrData ? period : null);

  useEffect(() => {
    // Se já temos dados carregados para este período, não precisa carregar novamente
    if (loadedPeriod === period && data) {
      // Limpa o estado deixado por um carregamento cancelado ou com falha
      setIsLoading(false);
      setError(null);
      return;
    }

    // Se temos dados SSR para este período e ainda não carregamos nada
    if (ssrData && !loadedPeriod) {
      setData(ssrData);
      setLoadedPeriod(period);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);

      try {
        const loaded = await loadTideData(period);

        if (!cancelled) {
          setData(loaded);
          setLoadedPeriod(period);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Falha ao carregar dados da tábua de marés. Tente novamente.');
          console.error('Error loading tide data:', err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [period, ssrData, loadedPeriod, data]);

  return { data, isLoading, error };
}
