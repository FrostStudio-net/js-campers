export type RentalSeason = { enabled: boolean; start_mmdd: string; end_mmdd: string };
// Demo-only default. In live mode the tenant-specific Rekstra catalog overrides this.
export const demoSeason: RentalSeason = { enabled: true, start_mmdd: '04-15', end_mmdd: '10-15' };
export type DateRange = { pickup: string; return: string };
export type Transmission = '' | 'manual' | 'automatic';
export type Trip = DateRange & {
  pickupTime: string;
  returnTime: string;
  travellers: string;
  transmission: Transmission;
  equipment: string[];
};
export type ContactDetails = {
  name: string;
  email: string;
  phone: string;
  country: string;
  notes: string;
};
export type Enquiry = { trip: Trip; contact: ContactDetails };

// Published seasonal guidance, used provisionally for this demo:
// https://www.jscamper.com/new-index
// Time options are demonstration values in Iceland local time.
export const rentalDemo = {
  season: { starts: '04-15', ends: '10-15' },
  hours: { firstMinute: 9 * 60, lastMinute: 17 * 60, increment: 30 },
  defaultTime: '10:00',
  calendarYears: 3,
};

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const shortDayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
});
const icelandToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Atlantic/Reykjavik' });
export const todayISO = () => icelandToday.format(new Date());
export const parseDate = (value: string) => new Date(value + 'T00:00:00Z');
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
export const formatDate = (value: string) => dayFormat.format(parseDate(value));
export const formatShortDate = (value: string) => shortDayFormat.format(parseDate(value));
export const shiftDays = (value: string, days: number) => {
  const date = parseDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDate(date);
};
export const nights = (range: DateRange) =>
  (Number(parseDate(range.return)) - Number(parseDate(range.pickup))) / 86400000;
export const duration = (range: DateRange) => {
  const count = nights(range);
  return count > 0 ? count + (count === 1 ? ' night' : ' nights') : '';
};
function isISO(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parseDate(value);
  return Number.isFinite(+parsed) && isoDate(parsed) === value;
}
export function seasonAllowsDate(season: RentalSeason, date: string) {
  return isISO(date) && (!season.enabled ||
    (date.slice(5) >= season.start_mmdd && date.slice(5) <= season.end_mmdd));
}
export function dateStatus(date: string, today: string, season: RentalSeason = demoSeason) {
  if (date < today) return 'past';
  if (Number(date.slice(0, 4)) > lastCalendarYear(today, season)) return 'outside-window';
  return seasonAllowsDate(season, date) ? 'open' : 'off-season';
}
export function validRange(range: DateRange, today = todayISO(), season: RentalSeason = demoSeason) {
  return isISO(range.pickup) && isISO(range.return) &&
    range.pickup.slice(0, 4) === range.return.slice(0, 4) &&
    range.pickup < range.return &&
    dateStatus(range.pickup, today, season) === 'open' &&
    dateStatus(range.return, today, season) === 'open';
}
export function nextPickup(today: string, season: RentalSeason = demoSeason) {
  if (!season.enabled) return today;
  const year = Number(today.slice(0, 4));
  const monthDay = today.slice(5);
  if (monthDay > season.end_mmdd) return (year + 1) + '-' + season.start_mmdd;
  return monthDay < season.start_mmdd ? year + '-' + season.start_mmdd : today;
}
export const lastCalendarYear = (today: string, season: RentalSeason = demoSeason) =>
  Number(nextPickup(today, season).slice(0, 4)) + rentalDemo.calendarYears - 1;

export const timeOptions = Array.from({
  length: Math.floor((rentalDemo.hours.lastMinute - rentalDemo.hours.firstMinute) / rentalDemo.hours.increment) + 1,
}, (_, i) => {
  const minute = rentalDemo.hours.firstMinute + i * rentalDemo.hours.increment;
  return String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0');
});
export const travellers = [
  { value: '1', label: '1 traveller' },
  { value: '2', label: '2 travellers' },
  { value: '3', label: '3 travellers' },
  { value: 'family', label: '2 adults + 2 children' },
  { value: 'other', label: 'Other group size' },
];
export const transmissions = [
  { value: '', label: 'No preference' },
  { value: 'manual', label: 'Manual' },
  { value: 'automatic', label: 'Automatic' },
] satisfies { value: Transmission; label: string }[];
export const equipmentOptions = ['Camping furniture', 'Child seat', 'Wi-Fi'];
export const travellerLabel = (value: string) => travellers.find(option => option.value === value)?.label;
export const transmissionLabel = (value: Transmission) => transmissions.find(option => option.value === value)?.label;

export function readTrip(params = new URLSearchParams(), acceptUnverifiedSeason = false): Trip {
  const range = { pickup: params.get('pickup') || '', return: params.get('return') || '' };
  const readTime = (key: 'pickupTime' | 'returnTime') => {
    const value = params.get(key) || '';
    return timeOptions.includes(value) ? value : rentalDemo.defaultTime;
  };
  const group = params.get('travellers') || '';
  const transmission = transmissions.find(option => option.value === params.get('transmission'));
  return {
    ...(validRange(range, undefined, acceptUnverifiedSeason ? { enabled: false, start_mmdd: '05-01', end_mmdd: '09-30' } : demoSeason) ? range : { pickup: '', return: '' }),
    pickupTime: readTime('pickupTime'), returnTime: readTime('returnTime'),
    travellers: travellerLabel(group) ? group : '2',
    transmission: transmission?.value ?? '', equipment: [],
  };
}
