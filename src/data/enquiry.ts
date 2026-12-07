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
export function dateStatus(date: string, today: string) {
  if (date < today) return 'past';
  if (Number(date.slice(0, 4)) > lastCalendarYear(today)) return 'outside-window';
  const monthDay = date.slice(5);
  return monthDay < rentalDemo.season.starts || monthDay > rentalDemo.season.ends ? 'off-season' : 'open';
}
function isISO(value: string) {
  const parsed = parseDate(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(+parsed) && isoDate(parsed) === value;
}
export function validRange(range: DateRange, today = todayISO()) {
  return isISO(range.pickup) && isISO(range.return) &&
    range.pickup.slice(0, 4) === range.return.slice(0, 4) &&
    range.pickup < range.return &&
    dateStatus(range.pickup, today) === 'open' && dateStatus(range.return, today) === 'open';
}
export function nextPickup(today: string) {
  const year = Number(today.slice(0, 4));
  const monthDay = today.slice(5);
  if (monthDay >= rentalDemo.season.ends) return (year + 1) + '-' + rentalDemo.season.starts;
  return monthDay < rentalDemo.season.starts ? year + '-' + rentalDemo.season.starts : today;
}

export const lastCalendarYear = (today: string) =>
  Number(nextPickup(today).slice(0, 4)) + rentalDemo.calendarYears - 1;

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

export function readTrip(params = new URLSearchParams()): Trip {
  const range = { pickup: params.get('pickup') || '', return: params.get('return') || '' };
  const readTime = (key: 'pickupTime' | 'returnTime') => {
    const value = params.get(key) || '';
    return timeOptions.includes(value) ? value : rentalDemo.defaultTime;
  };
  const group = params.get('travellers') || '';
  const transmission = transmissions.find(option => option.value === params.get('transmission'));
  return {
    ...(validRange(range) ? range : { pickup: '', return: '' }),
    pickupTime: readTime('pickupTime'), returnTime: readTime('returnTime'),
    travellers: travellerLabel(group) ? group : '2',
    transmission: transmission?.value ?? '', equipment: [],
  };
}
