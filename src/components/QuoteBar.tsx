import { useState } from 'react';
import { readTrip, validRange } from '../data/enquiry';
import type { CamperLanguage } from '../data/camperCopy';
import { TripControls } from './TripControls';
import { useAvailability, liveBookingMode } from '../data/availability';

export function QuoteBar({ compact = false, language = 'en', label = 'Get a quote' }: {
  compact?: boolean;
  language?: CamperLanguage;
  label?: string;
}) {
  const { season, loading, error } = useAvailability();
  const [trip, setTrip] = useState(() => readTrip(undefined, liveBookingMode));
  const ready = !liveBookingMode || (!!season && !loading && !error);
  const valid = !!season && validRange(trip, undefined, season);
  const query = new URLSearchParams({
    pickup: trip.pickup, return: trip.return, travellers: trip.travellers,
  });
  if (!compact) {
    query.set('pickupTime', trip.pickupTime);
    query.set('returnTime', trip.returnTime);
  }

  return <div className={compact ? 'camper-quote-form' : 'quote-bar'}>
    <TripControls trip={trip} change={setTrip} includeTimes={!compact} language={language} season={season} disabled={!ready}/>
    <a className="button primary quote-submit" href={ready && valid ? '/book?' + query : '/book'}>{label}</a>
    {liveBookingMode && (loading || error) && <p className="fine-print" role="status">{error || 'Checking rental dates with Rekstra…'}</p>}
  </div>;
}
