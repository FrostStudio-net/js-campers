import { useState } from 'react';
import { readTrip } from '../data/enquiry';
import type { CamperLanguage } from '../data/camperCopy';
import { TripControls } from './TripControls';

export function QuoteBar({ compact = false, language = 'en', label = 'Get a quote' }: {
  compact?: boolean;
  language?: CamperLanguage;
  label?: string;
}) {
  const [trip, setTrip] = useState(() => readTrip());
  const query = new URLSearchParams({
    pickup: trip.pickup, return: trip.return, travellers: trip.travellers,
  });
  if (!compact) {
    query.set('pickupTime', trip.pickupTime);
    query.set('returnTime', trip.returnTime);
  }

  return <div className={compact ? 'camper-quote-form' : 'quote-bar'}>
    <TripControls trip={trip} change={setTrip} includeTimes={!compact} language={language}/>
    <a className="button primary quote-submit" href={'/book?' + query}>{label}</a>
  </div>;
}
