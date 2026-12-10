import { timeOptions, type Trip, type RentalSeason } from '../data/enquiry';
import type { CamperLanguage } from '../data/camperCopy';
import { tripCopy } from '../data/tripCopy';
import { DateRangePicker } from './DateRangePicker';
import { Dropdown } from './Dropdown';

const times = timeOptions.map(value => ({ value, label: value }));

export function TripControls({ trip, change, includeTimes = true, language = 'en', season, disabled = false }: {
  trip: Trip;
  change: (trip: Trip) => void;
  includeTimes?: boolean;
  language?: CamperLanguage;
  season?: RentalSeason | null;
  disabled?: boolean;
}) {
  const copy = tripCopy[language];
  return <div className="trip-controls">
    <DateRangePicker value={trip} onChange={range => change({ ...trip, ...range })} language={language} season={season} disabled={disabled}
      timeControl={includeTimes ? field => {
        const key = field === 'pickup' ? 'pickupTime' : 'returnTime';
        return <Dropdown compact label={field === 'pickup' ? 'Pick-up time' : 'Return time'}
          options={times} value={trip[key]} onChange={value => change({ ...trip, [key]: value })}/>;
      } : undefined}/>
    <Dropdown label={copy.travellers} icon="users" options={copy.travellerOptions}
      value={trip.travellers} onChange={travellers => change({ ...trip, travellers })}/>
  </div>;
}
