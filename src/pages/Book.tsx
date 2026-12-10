import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Dropdown } from '../components/Dropdown';
import { TripControls } from '../components/TripControls';
import { ButtonLink, Icon, PageIntro, Picture } from '../components/UI';
import { duration, equipmentOptions, formatDate, readTrip, transmissionLabel, transmissions, travellerLabel, validRange, type ContactDetails, type Trip } from '../data/enquiry';
import { photos } from '../data/images';
import { useAvailability } from '../data/availability';
import { submitEnquiry } from '../data/submitEnquiry';
import { buildGuestNote, getQuote, quoteIsExpired, readPublicSettings, submitRequest, type PublicQuote, type RequestReceipt } from '../data/rekstraPublic';

function TripFacts({ trip }: { trip: Trip }) {
  const dateAndTime = (date: string, time: string) => date ? formatDate(date) + ' · ' + time : 'Choose a date';
  const facts = [
    ['Pick-up', dateAndTime(trip.pickup, trip.pickupTime)],
    ['Return', dateAndTime(trip.return, trip.returnTime)],
    ['Duration', duration(trip) || 'Once dates are selected'],
    ['Travellers', travellerLabel(trip.travellers)],
    ['Transmission', transmissionLabel(trip.transmission)],
    ...(trip.equipment.length ? [['Equipment', trip.equipment.join(', ')]] : []),
  ];
  return <dl className="trip-facts">{facts.map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function TripSummary({ trip, edit, camperName = 'Toyota Hilux 4×4', disabled = false }: { trip: Trip; edit: () => void; camperName?: string; disabled?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <aside className="trip-summary" aria-label="Trip summary">
    <button type="button" className="summary-toggle" aria-expanded={expanded} aria-controls={id}
      onClick={() => setExpanded(!expanded)}>
      <span>Trip summary <small>{duration(trip) || camperName}</small></span><Icon name="down" size={18}/>
    </button>
    <div className="summary-body" id={id} data-expanded={expanded}>
      <Picture photo={photos.exterior} eager/>
      <div className="summary-copy">
        <div className="summary-heading"><h2>{camperName}</h2><button type="button" className="button text" onClick={edit} disabled={disabled}>Edit trip</button></div>
        <TripFacts trip={trip}/>
      </div>
    </div>
  </aside>;
}

const blankContact: ContactDetails = { name: '', email: '', phone: '', country: '', notes: '' };
const contactFields = [
  { key: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { key: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
  { key: 'phone', label: 'Phone number with country code', type: 'tel', autoComplete: 'tel', placeholder: '+354 …' },
  { key: 'country', label: 'Country', type: 'text', autoComplete: 'country-name' },
] as const;

const integration = readPublicSettings();
const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'ISK', maximumFractionDigits: 0 });

export function Book() {
  const [trip, setTrip] = useState(() => readTrip(new URLSearchParams(window.location.search), integration.mode === 'live'));
  const [contact, setContact] = useState(blankContact);
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const [receipt, setReceipt] = useState<RequestReceipt | null>(null);
  const { catalog, season, loading: calendarLoading, error: catalogError } = useAvailability();
  const [categoryId, setCategoryId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [quote, setQuote] = useState<PublicQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const inflight = useRef(false);
  // If a response is lost, retry the exact same submission with the exact same request UUID.
  const attempt = useRef<{ signature: string; id: string } | null>(null);
  const selectionRevision = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const live = integration.mode === 'live';

  useEffect(() => {
    if (!catalog) return;
    setCategoryId(catalog.categories.length === 1 ? catalog.categories[0].id : '');
    setLocationId(catalog.locations.length === 1 ? catalog.locations[0].id : '');
  }, [catalog]);
  // A direct /book link may carry dates chosen before an updated season was fetched.
  useEffect(() => {
    if (live && season && trip.pickup && !validRange(trip, undefined, season)) {
      changeTrip({ ...trip, pickup: '', return: '' });
      if (step !== 1) setStep(1);
    }
  }, [season]);

  function goTo(next: 1 | 2, message = '') {
    setStep(next);
    setError(message);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function changeTrip(value: Trip) {
    selectionRevision.current++;
    setTrip(value);
    setError('');
    setQuote(null);
    attempt.current = null;
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inflight.current) return;
    if (!season || !validRange(trip, undefined, season)) {
      goTo(1, 'Choose a pick-up and return date within the displayed rental season.');
      return;
    }
    if (integration.mode === 'misconfigured') {
      setError('The Rekstra booking connection is not configured correctly. Please contact JS Campers.');
      return;
    }
    if (step === 1 && !live) {
      goTo(2);
      return;
    }
    inflight.current = true;
    setBusy(true);
    setError('');
    try {
      if (step === 1) {
        if (!catalog || !categoryId || !locationId) {
          setError(catalogError || 'Choose a camper category and pick-up location.');
          return;
        }
        const revision = selectionRevision.current;
        const freshQuote = await getQuote(integration, trip, categoryId, locationId);
        if (selectionRevision.current !== revision) {
          setError('Your trip details changed. Please check the price again.');
          return;
        }
        setQuote(freshQuote);
        attempt.current = null;
        goTo(2);
        return;
      }
      if (!live) {
        const result = await submitEnquiry({ trip, contact });
        if (result.status === 'invalid-dates') { goTo(1, 'Please select your rental dates again.'); return; }
      } else {
        if (!quote || quoteIsExpired(quote)) {
          setQuote(null);
          goTo(1, 'Your price quote has expired. Please request a new quote.');
          return;
        }
        const signature = JSON.stringify({ quote: quote.quote_id, contact, trip });
        if (attempt.current?.signature !== signature) attempt.current = { signature, id: crypto.randomUUID() };
        // Validate the combined notes before making any network request.
        buildGuestNote(trip, contact);
        const accepted = await submitRequest(integration, quote, contact, trip, attempt.current.id);
        setReceipt(accepted);
      }
      setContact(blankContact);
      setComplete(true);
      requestAnimationFrame(() => heading.current?.focus());
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Unable to submit your enquiry. Please try again.';
      // A stale or unavailable quote must be refreshed before retrying.
      if (live && reason instanceof Error && 'status' in reason && reason.status === 409) {
        setQuote(null);
        goTo(1, message);
      } else {
        setError(message);
      }
    } finally {
      inflight.current = false;
      setBusy(false);
    }
  }

  return <>
    <PageIntro title="Request a quote" description={live
      ? 'Check a live quote and send a booking request. JS Campers will review and confirm availability.'
      : 'Share your trip plans and contact details. This is a design preview; no booking request is sent.'}/>
    {complete ? <section className="enquiry-form enquiry-confirmation" role="status">
      <h2 ref={heading} tabIndex={-1}>{live ? 'Request received' : 'Demo enquiry complete'}</h2>
      {receipt ? <>
        <p>Thank you. Your request reference is <strong>{receipt.reference}</strong>.</p>
        <p>JS Campers will review your request. No camper has been reserved or payment collected. Please wait for confirmation from the rental team.</p>
      </> : <p>Your enquiry was simulated. No information was sent or saved.</p>}
      <ButtonLink to="/" variant="outline">Back to homepage</ButtonLink>
    </section> : <section className="enquiry-layout">
      <TripSummary trip={trip} edit={() => goTo(1)} disabled={busy} camperName={live ? catalog?.categories.find(item => item.id === categoryId)?.name : undefined}/>
      <form className="enquiry-form" onSubmit={advance}>
        <ol className="enquiry-steps" aria-label="Enquiry progress">
          <li aria-current={step === 1 ? 'step' : undefined}>Your trip</li>
          <li aria-current={step === 2 ? 'step' : undefined}>Your details</li>
        </ol>
        <h2 className="step-heading" ref={heading} tabIndex={-1}>{step === 1 ? 'Your trip' : 'Your details'}</h2>
        {integration.mode === 'misconfigured' && <p className="form-error" role="alert">The online booking connection needs to be configured before requests can be submitted.</p>}
        {step === 1 ? <>
          {live && (calendarLoading || catalogError) && <p className="fine-print" role="status">{catalogError || 'Checking rental season with Rekstra…'}</p>}
          <TripControls trip={trip} change={changeTrip} season={season} disabled={calendarLoading || !!catalogError}/>
          {live && <div className="rekstra-choices">
            <p className="rekstra-choices-title">Available rental options</p>
            {catalog ? <>
              <Dropdown label="Camper category" value={categoryId}
                options={[{ value: '', label: 'Choose a camper' }, ...catalog.categories.map(item => ({ value: item.id, label: item.name }))]}
                onChange={value => { selectionRevision.current++; setCategoryId(value); setQuote(null); setError(''); }}/>
              <Dropdown label="Pick-up and return location" value={locationId}
                options={[{ value: '', label: 'Choose a location' }, ...catalog.locations.map(item => ({ value: item.id, label: item.name }))]}
                onChange={value => { selectionRevision.current++; setLocationId(value); setQuote(null); setError(''); }}/>
            </> : <p className="fine-print" role="status">{catalogError || 'Loading rental options from Rekstra…'}</p>}
          </div>}
          <Dropdown label="Transmission preference" value={trip.transmission} options={transmissions}
            onChange={transmission => changeTrip({ ...trip, transmission })}/>
          <fieldset className="equipment-preferences">
            <legend>Equipment preferences <span>(optional)</span></legend>
            <div>{equipmentOptions.map(item => <label key={item} className="equipment-choice">
              <input type="checkbox" checked={trip.equipment.includes(item)} onChange={event => changeTrip({
                ...trip, equipment: event.target.checked ? [...trip.equipment, item] : trip.equipment.filter(value => value !== item),
              })}/>
              <span>{item}</span>
            </label>)}</div>
          </fieldset>
          <p className="fine-print">Times are in Iceland local time. Rental dates follow Rekstra’s configured availability in live mode. Equipment and transmission are requests, not priced extras.</p>
        </> : <>
          {live && quote && <section className="rekstra-quote" aria-label="Live rental quote" role="status">
            <span>Rental quote · {quote.quote.currency}</span>
            <strong>{money.format(quote.quote.total_isk)}</strong>
            <p>Price calculated by Rekstra. Valid until {new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Atlantic/Reykjavik' }).format(new Date(quote.expires_at))} (Iceland time). This does not reserve a vehicle. Preferences are subject to confirmation and are not included as priced extras.</p>
          </section>}
          <div className="form-grid">
            {contactFields.map(({ key, label, ...attributes }) => <label key={key}>{label}
              <input {...attributes} required disabled={busy} value={contact[key]} onChange={event => setContact({ ...contact, [key]: event.target.value })}
                maxLength={key === 'name' ? 120 : key === 'phone' ? 40 : key === 'email' ? 254 : 60}
                pattern={key === 'phone' ? '\\+[0-9][0-9 .\\(\\)\\-]{5,19}' : undefined}
                title={key === 'phone' ? 'Start with + and include your international country code' : undefined}/>
            </label>)}
            <label className="full">Additional information <textarea rows={3} maxLength={300} disabled={busy} value={contact.notes}
              onChange={event => setContact({ ...contact, notes: event.target.value })}/></label>
          </div>
          <details className="enquiry-review">
            <summary>Review enquiry details <Icon name="down" size={18}/></summary>
            <TripFacts trip={trip}/>
          </details>
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="enquiry-actions">
          {step === 2 && <button type="button" className="button outline" disabled={busy} onClick={() => goTo(1)}>Back</button>}
          <button type="submit" className="button primary" disabled={busy || integration.mode === 'misconfigured' || (step === 1 && live && (!catalog || calendarLoading || !!catalogError))}>
            {busy ? (step === 1 ? 'Checking availability…' : 'Sending request…') :
              step === 1 ? (live ? 'Check live price' : 'Continue') : (live ? 'Send booking request' : 'Submit demo enquiry')}
          </button>
        </div>
        <p className="fine-print">{live
          ? 'Your information will be sent to JS Campers for handling this request. This is not a confirmed reservation and no payment is collected.'
          : 'Demo only. Use fictional details. Nothing is sent or saved.'}</p>
      </form>
    </section>}
  </>;
}
