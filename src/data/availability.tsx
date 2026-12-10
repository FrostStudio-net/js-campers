import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { demoSeason, type RentalSeason } from './enquiry';
import { getCatalog, readPublicSettings, type Catalog } from './rekstraPublic';

const settings = readPublicSettings();
export const liveBookingMode = settings.mode === 'live';
type Availability = { season: RentalSeason | null; catalog: Catalog | null; loading: boolean; error: string };
const Context = createContext<Availability>({ season: demoSeason, catalog: null, loading: false, error: '' });
export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Availability>(() => liveBookingMode
    ? { season: null, catalog: null, loading: true, error: '' }
    : { season: demoSeason, catalog: null, loading: false, error: settings.mode === 'misconfigured' ? 'Booking configuration is invalid.' : '' });
  useEffect(() => {
    if (!liveBookingMode) return;
    let mounted = true;
    getCatalog(settings).then(catalog => {
      if (mounted) setState({ season: catalog.season, catalog, loading: false, error: '' });
    }).catch((error: unknown) => {
      if (mounted) setState({ season: null, catalog: null, loading: false,
        error: error instanceof Error ? error.message : 'Unable to load rental dates from Rekstra.' });
    });
    return () => { mounted = false; };
  }, []);
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useAvailability() { return useContext(Context); }
