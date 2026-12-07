import { useId, useRef, useState, type FormEvent } from 'react';
import { Dropdown } from '../components/Dropdown';
import { TripControls } from '../components/TripControls';
import { ButtonLink, Icon, PageIntro, Picture } from '../components/UI';
import { duration, equipmentOptions, formatDate, readTrip, transmissionLabel, transmissions, travellerLabel, validRange, type ContactDetails, type Trip } from '../data/enquiry';
import { photos } from '../data/images';
import { submitEnquiry } from '../data/submitEnquiry';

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

function TripSummary({ trip, edit }: { trip: Trip; edit: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return <aside className="trip-summary" aria-label="Trip summary">
    <button type="button" className="summary-toggle" aria-expanded={expanded} aria-controls={id}
      onClick={() => setExpanded(!expanded)}>
      <span>Trip summary <small>{duration(trip) || 'Toyota Hilux 4×4'}</small></span><Icon name="down" size={18}/>
    </button>
    <div className="summary-body" id={id} data-expanded={expanded}>
      <Picture photo={photos.exterior} eager/>
      <div className="summary-copy">
        <div className="summary-heading"><h2>Toyota Hilux 4×4</h2><button type="button" className="button text" onClick={edit}>Edit trip</button></div>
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

export function Book() {
  const [trip, setTrip] = useState(() => readTrip(new URLSearchParams(window.location.search)));
  const [contact, setContact] = useState(blankContact);
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  function goTo(next: 1 | 2, message = '') {
    setStep(next);
    setError(message);
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validRange(trip)) {
      goTo(1, 'Choose a pick-up and return date within the same rental season.');
      return;
    }
    if (step === 1) {
      goTo(2);
      return;
    }
    const result = await submitEnquiry({ trip, contact });
    if (result.status === 'invalid-dates') {
      goTo(1, 'Please select your rental dates again.');
      return;
    }
    setContact(blankContact);
    setComplete(true);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return <>
    <PageIntro title="Request a quote" description="Share your trip plans and contact details. JS Campers will confirm availability and pricing for live enquiries."/>
    {complete ? <section className="enquiry-form enquiry-confirmation">
      <h2 ref={heading} tabIndex={-1}>Demo enquiry complete</h2>
      <p>Your enquiry was simulated. No information was sent or saved.</p>
      <ButtonLink to="/" variant="outline">Back to homepage</ButtonLink>
    </section> : <section className="enquiry-layout">
      <TripSummary trip={trip} edit={() => goTo(1)}/>
      <form className="enquiry-form" onSubmit={advance}>
        <ol className="enquiry-steps" aria-label="Enquiry progress">
          <li aria-current={step === 1 ? 'step' : undefined}>Your trip</li>
          <li aria-current={step === 2 ? 'step' : undefined}>Your details</li>
        </ol>
        <h2 className="step-heading" ref={heading} tabIndex={-1}>{step === 1 ? 'Your trip' : 'Your details'}</h2>
        {step === 1 ? <>
          <TripControls trip={trip} change={value => { setTrip(value); setError(''); }}/>
          <Dropdown label="Transmission preference" value={trip.transmission} options={transmissions}
            onChange={transmission => setTrip({ ...trip, transmission })}/>
          <fieldset className="equipment-preferences">
            <legend>Equipment preferences <span>(optional)</span></legend>
            <div>{equipmentOptions.map(item => <label key={item} className="equipment-choice">
              <input type="checkbox" checked={trip.equipment.includes(item)} onChange={event => setTrip({
                ...trip, equipment: event.target.checked ? [...trip.equipment, item] : trip.equipment.filter(value => value !== item),
              })}/>
              <span>{item}</span>
            </label>)}</div>
          </fieldset>
          <p className="fine-print">Times are in Iceland local time and use a demo schedule.</p>
        </> : <>
          <div className="form-grid">
            {contactFields.map(({ key, label, ...attributes }) => <label key={key}>{label}
              <input {...attributes} required value={contact[key]} onChange={event => setContact({ ...contact, [key]: event.target.value })}
                pattern={key === 'phone' ? '\\+[0-9][0-9 .\\(\\)\\-]{5,19}' : undefined}
                title={key === 'phone' ? 'Start with + and include your international country code' : undefined}/>
            </label>)}
            <label className="full">Additional information <textarea rows={3} value={contact.notes}
              onChange={event => setContact({ ...contact, notes: event.target.value })}/></label>
          </div>
          <details className="enquiry-review">
            <summary>Review enquiry details <Icon name="down" size={18}/></summary>
            <TripFacts trip={trip}/>
          </details>
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="enquiry-actions">
          {step === 2 && <button type="button" className="button outline" onClick={() => goTo(1)}>Back</button>}
          <button type="submit" className="button primary">{step === 1 ? 'Continue' : 'Submit demo enquiry'}</button>
        </div>
        <p className="fine-print">Demo only. Use fictional details. Nothing is sent or saved.</p>
      </form>
    </section>}
  </>;
}
