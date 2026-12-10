/** JS Campers → Rekstra public website channel (no privileged keys in the browser). */
import type { ContactDetails, Trip, RentalSeason } from './enquiry';
import { travellerLabel, transmissionLabel } from './enquiry';

export type RekstraMode = 'demo' | 'live' | 'misconfigured';
export type PublicSettings = { mode: RekstraMode; endpoint: string; websiteId: string };
export type CatalogItem = { id: string; name: string };
export type Catalog = {
  locations: Array<CatalogItem & { time_zone: string }>;
  categories: CatalogItem[];
  season: RentalSeason;
};
export type PublicQuote = {
  quote_id: string;
  expires_at: string;
  quote: { currency: string; total_isk: number; days?: number; net_isk?: number; tax_isk?: number };
};
export type RequestReceipt = { id: string; reference: string; status: 'pending' };

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

/** Fail closed: an explicitly enabled but incorrectly configured connection is never treated as a demo. */
export function readPublicSettings(source: Record<string, string | undefined> = env): PublicSettings {
  if (source.VITE_REKSTRA_BOOKINGS_ENABLED !== 'true') return { mode: 'demo', endpoint: '', websiteId: '' };
  const rawUrl = (source.VITE_REKSTRA_PUBLIC_API_URL ?? '').trim();
  const websiteId = (source.VITE_REKSTRA_WEBSITE_ID ?? '').trim();
  try {
    const endpoint = new URL(rawUrl);
    const isLocal = ['localhost', '127.0.0.1'].includes(endpoint.hostname);
    const safe = endpoint.protocol === 'https:' || (endpoint.protocol === 'http:' && isLocal);
    if (!safe || !uuidPattern.test(websiteId) || !endpoint.pathname.endsWith('/functions/v1/rental-public') ||
        endpoint.search || endpoint.hash || endpoint.username || endpoint.password) throw Error('Invalid public API settings');
    return { mode: 'live', endpoint: endpoint.href, websiteId };
  } catch {
    return { mode: 'misconfigured', endpoint: '', websiteId: '' };
  }
}

export class RekstraPublicError extends Error {
  constructor(message: string, public readonly status: number) { super(message); this.name = 'RekstraPublicError'; }
}

const errors: Record<number, string> = {
  400: 'Please review your rental dates and details.',
  403: 'The website booking connection is not authorized. Please contact JS Campers.',
  404: 'Online booking requests are not available at the moment.',
  409: 'Availability or pricing has changed. Please return to your trip and request a fresh quote.',
  429: 'Too many requests. Please try again later.',
  503: 'The booking service is temporarily unavailable. Please try again later.',
};

async function callPublic<T>(settings: PublicSettings, body: Record<string, unknown>, fetcher: typeof fetch = fetch): Promise<T> {
  if (settings.mode !== 'live') throw new RekstraPublicError('The live booking connection is not configured.', 0);
  const url = new URL(settings.endpoint);
  url.searchParams.set('website', settings.websiteId);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetcher(url.toString(), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), credentials: 'omit', mode: 'cors', cache: 'no-store', signal: controller.signal,
    });
    if (!response.ok) throw new RekstraPublicError(errors[response.status] ?? 'Unable to process the request. Please try again.', response.status);
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Unexpected booking service response.');
    return data as T;
  } catch (error) {
    if (error instanceof RekstraPublicError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new RekstraPublicError('The booking service took too long to respond. Please try again.', 0);
    }
    throw new RekstraPublicError('Unable to contact the booking service. Please check your connection.', 0);
  } finally {
    clearTimeout(timeout);
  }
}

function validItem(value: unknown): value is CatalogItem {
  if (!value || typeof value !== 'object') return false;
  const x = value as Record<string, unknown>;
  return typeof x.id === 'string' && uuidPattern.test(x.id) && typeof x.name === 'string' && x.name.length > 0;
}

export function validatePublicSeason(value: unknown): RentalSeason {
  const row = value as Record<string, unknown> | null;
  const validDay = (value: unknown): value is string => {
    if (typeof value !== 'string' || !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) return false;
    const date = new Date(`2025-${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(5, 10) === value;
  };
  if (!row || Array.isArray(row) || typeof row.enabled !== 'boolean' ||
      !validDay(row.start_mmdd) || !validDay(row.end_mmdd) || row.start_mmdd > row.end_mmdd) {
    throw new RekstraPublicError('Rental season settings are unavailable. Please try again.', 0);
  }
  return { enabled: row.enabled, start_mmdd: row.start_mmdd, end_mmdd: row.end_mmdd };
}

export async function getCatalog(settings: PublicSettings, fetcher?: typeof fetch): Promise<Catalog> {
  const data = await callPublic<Catalog>(settings, { action: 'catalog' }, fetcher);
  if (!Array.isArray(data.categories) || !data.categories.every(validItem) ||
      !Array.isArray(data.locations) || !data.locations.every(item => validItem(item) && typeof item.time_zone === 'string')) {
    throw new RekstraPublicError('The booking service returned an invalid fleet catalog.', 0);
  }
  return { ...data, season: validatePublicSeason(data.season) };
}

/** Iceland has been UTC+00 year-round since 1968; the UI currently offers Iceland local times only. */
export function localIcelandToIso(date: string, time: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new RekstraPublicError('Please select valid dates and times.', 400);
  }
  const iso = `${date}T${time}:00Z`;
  if (!Number.isFinite(Date.parse(iso)) || new Date(iso).toISOString().slice(0, 19) !== iso.slice(0, 19)) {
    throw new RekstraPublicError('Please select valid dates and times.', 400);
  }
  return iso;
}

export async function getQuote(settings: PublicSettings, trip: Trip, category: string, location: string,
  fetcher?: typeof fetch): Promise<PublicQuote> {
  if (!uuidPattern.test(category) || !uuidPattern.test(location)) throw new RekstraPublicError('Choose a camper category and pick-up location.', 400);
  const data = await callPublic<PublicQuote>(settings, {
    action: 'quote', category, pickup: location,
    start: localIcelandToIso(trip.pickup, trip.pickupTime),
    end: localIcelandToIso(trip.return, trip.returnTime),
  }, fetcher);
  if (!uuidPattern.test(data.quote_id) || !Number.isFinite(Date.parse(data.expires_at)) ||
      !data.quote || data.quote.currency !== 'ISK' ||
      typeof data.quote.total_isk !== 'number' || !Number.isFinite(data.quote.total_isk) || data.quote.total_isk < 0) {
    throw new RekstraPublicError('The booking service returned an invalid quote.', 0);
  }
  return data;
}

export function buildGuestNote(trip: Trip, contact: ContactDetails): string {
  const items = [
    `Travellers: ${travellerLabel(trip.travellers) ?? trip.travellers}`,
    ...(trip.transmission ? [`Transmission preference: ${transmissionLabel(trip.transmission)}`] : []),
    ...(trip.equipment.length ? [`Equipment requested (not priced): ${trip.equipment.join(', ')}`] : []),
    ...(contact.country.trim() ? [`Country: ${contact.country.trim()}`] : []),
    ...(contact.notes.trim() ? [`Guest notes: ${contact.notes.trim()}`] : []),
  ];
  const note = items.join('\n');
  if (note.length > 500) throw new RekstraPublicError('Please shorten the additional information to continue.', 400);
  return note;
}

export async function submitRequest(settings: PublicSettings, quote: PublicQuote, contact: ContactDetails,
  trip: Trip, requestId: string, fetcher?: typeof fetch): Promise<RequestReceipt> {
  if (!uuidPattern.test(requestId) || !uuidPattern.test(quote.quote_id)) throw new RekstraPublicError('Invalid booking request ID.', 400);
  const data = await callPublic<RequestReceipt>(settings, {
    action: 'request', quote_id: quote.quote_id, request_id: requestId,
    name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(),
    note: buildGuestNote(trip, contact),
  }, fetcher);
  if (data.status !== 'pending' || !uuidPattern.test(data.id) || typeof data.reference !== 'string') {
    throw new RekstraPublicError('Unexpected booking request response.', 0);
  }
  return data;
}

export function quoteIsExpired(quote: PublicQuote): boolean {
  // Allow the customer enough time to submit; re-quote instead of sending a nearly expired quote.
  return Date.parse(quote.expires_at) <= Date.now() + 5000;
}
