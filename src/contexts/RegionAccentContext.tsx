import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type RegionAccent =
  | 'india'
  | 'rajasthan'
  | 'kerala'
  | 'himalayas'
  | 'coast'
  | 'northeast';

interface RegionAccentContextValue {
  regionAccent: RegionAccent;
  setRegionAccent: (region: RegionAccent) => void;
}

const RegionAccentContext = createContext<RegionAccentContextValue | undefined>(undefined);

export function RegionAccentProvider({ children }: { children: ReactNode }) {
  const [regionAccent, setRegionAccent] = useState<RegionAccent>('india');

  useEffect(() => {
    document.documentElement.setAttribute('data-region', regionAccent);
  }, [regionAccent]);

  return (
    <RegionAccentContext.Provider value={{ regionAccent, setRegionAccent }}>
      {children}
    </RegionAccentContext.Provider>
  );
}

export function useRegionAccent() {
  const ctx = useContext(RegionAccentContext);
  if (!ctx) {
    throw new Error('useRegionAccent must be used within RegionAccentProvider');
  }
  return ctx;
}
