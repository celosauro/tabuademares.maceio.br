import { createContext, useContext, ReactNode } from 'react';
import { TideData } from '../types/tide';
import { PeriodKey } from '../utils/period';

interface SSRDataContextType {
  initialData: Map<PeriodKey, TideData>;
}

const SSRDataContext = createContext<SSRDataContextType>({
  initialData: new Map(),
});

interface SSRDataProviderProps {
  children: ReactNode;
  initialData?: Map<PeriodKey, TideData>;
}

export function SSRDataProvider({ children, initialData = new Map() }: SSRDataProviderProps) {
  return (
    <SSRDataContext.Provider value={{ initialData }}>
      {children}
    </SSRDataContext.Provider>
  );
}

export function useSSRData() {
  return useContext(SSRDataContext);
}
