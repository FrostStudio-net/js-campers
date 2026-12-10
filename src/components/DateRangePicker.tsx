import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { dateStatus, nights, isoDate, lastCalendarYear, nextPickup, parseDate, demoSeason, shiftDays, todayISO, validRange, type DateRange, type RentalSeason } from '../data/enquiry';
import { Dropdown } from './Dropdown';
import { Icon } from './UI';

import type { CamperLanguage } from '../data/camperCopy';
import { tripCopy } from '../data/tripCopy';
const monthDate = (month: number, day = 1) => new Date(Date.UTC(Math.floor(month / 12), month % 12, day));
const monthOf = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
export function DateRangePicker({ value, onChange, timeControl, language = 'en', season = demoSeason, disabled = false }: {
  value: DateRange;
  onChange: (range: DateRange) => void;
  timeControl?: (field: keyof DateRange) => ReactNode;
  language?: CamperLanguage;
  season?: RentalSeason | null;
  disabled?: boolean;
}) {
  const copy = tripCopy[language];
  const { monthFormat, monthOptions, weekdays, dayFormat, shortDayFormat } = useMemo(() => {
    const formatter = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(copy.locale, { ...options, timeZone: 'UTC' });
    const monthFormat = formatter({ month: 'long' });
    const weekdayFormat = formatter({ weekday: 'long' });
    return {
      monthFormat,
      monthOptions: Array.from({ length: 12 }, (_, i) => ({
        value: String(i), label: monthFormat.format(monthDate(2027 * 12 + i)),
      })),
      weekdays: Array.from({ length: 7 }, (_, i) => weekdayFormat.format(new Date(Date.UTC(2027, 0, 4 + i)))),
      dayFormat: formatter({ day: 'numeric', month: 'short', year: 'numeric' }),
      shortDayFormat: formatter({ day: 'numeric', month: 'short' }),
    };
  }, [copy]);
  const formatDate = (date: string) => dayFormat.format(parseDate(date));
  const formatShortDate = (date: string) => shortDayFormat.format(parseDate(date));
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const id = useId();
  const [activeField, setActiveField] = useState<keyof DateRange | null>(null);
  const open = activeField !== null;
  const [today, setToday] = useState(todayISO);
  const [draft, setDraft] = useState(value);
  const [choosingReturn, setChoosingReturn] = useState(false);
  const [month, setMonth] = useState(0);
  const [focused, setFocused] = useState('');
  const [hovered, setHovered] = useState('');
  const focusDate = useRef(false);
  const currentYear = Number(today.slice(0, 4));
  const startYear = currentYear;
  const endYear = lastCalendarYear(today, season ?? demoSeason);
  const minMonth = startYear * 12;
  const maxMonth = endYear * 12 + 11;
  const nightCount = nights(draft);
  const selectedDuration = nightCount > 0 ? copy.nights(nightCount) : '';
  const previewEnd = choosingReturn && !draft.return && validRange({ ...draft, return: hovered }, today, season ?? demoSeason) ? hovered : '';
  const selectionEnd = draft.return || previewEnd;

  useLayoutEffect(() => {
    if (!open || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    if (focusDate.current) {
      dialog.current.querySelector<HTMLButtonElement>('[data-date="' + focused + '"]')?.focus();
      focusDate.current = false;
    }
  }, [open, focused, month]);

  function show(field: keyof DateRange, button: HTMLButtonElement) {
    const current = todayISO();
    const range = validRange(value, current, season ?? demoSeason) ? value : { pickup: '', return: '' };
    const date = range[field] || range.pickup || nextPickup(current, season ?? demoSeason);
    trigger.current = button;
    setToday(current);
    setDraft(range);
    setChoosingReturn(field === 'return' && Boolean(range.pickup));
    setMonth(monthOf(date));
    setFocused(date);
    setHovered('');
    focusDate.current = true;
    setActiveField(field);
  }

  function close() {
    dialog.current?.close();
    setActiveField(null);
    trigger.current?.focus();
  }

  function changeMonth(next: number) {
    if (next < minMonth || next > maxMonth) return;
    const first = isoDate(monthDate(next));
    const suggested = nextPickup(first < today ? today : first, season ?? demoSeason);
    setMonth(next);
    setFocused(monthOf(suggested) === next ? suggested : first);
    setHovered('');
  }

  function choose(date: string) {
    if (choosingReturn) {
      const range = { pickup: draft.pickup, return: date };
      if (!validRange(range, today, season ?? demoSeason)) return;
      setDraft(range);
      setChoosingReturn(false);
    } else {
      if (!validRange({ pickup: date, return: shiftDays(date, 1) }, today, season ?? demoSeason)) return;
      setDraft({ pickup: date, return: '' });
      setChoosingReturn(true);
    }
    setHovered('');
  }

  function dayKeys(event: KeyboardEvent<HTMLButtonElement>, date: string) {
    const weekday = (parseDate(date).getUTCDay() + 6) % 7;
    const offsets: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday,
    };
    let next: string;
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const target = monthOf(date) + (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1);
      const lastDay = monthDate(target + 1, 0).getUTCDate();
      next = isoDate(monthDate(target, Math.min(Number(date.slice(8)), lastDay)));
    } else if (Object.hasOwn(offsets, event.key)) {
      next = shiftDays(date, offsets[event.key]);
    } else {
      return;
    }
    event.preventDefault();
    const target = monthOf(next);
    if (target < minMonth || target > maxMonth) return;
    const visibleMonths = window.matchMedia('(max-width: 650px)').matches ? 1 : 2;
    if (target < month || target >= month + visibleMonths) setMonth(target);
    focusDate.current = true;
    setFocused(next);
    setHovered(choosingReturn ? next : '');
  }

  function renderMonth(view: number) {
    const first = monthDate(view);
    const count = monthDate(view + 1, 0).getUTCDate();
    const offset = (first.getUTCDay() + 6) % 7;
    const title = monthFormat.format(first) + ' ' + first.getUTCFullYear();
    return <div className="calendar-month" key={view}>
      <h3>{title}</h3>
      <table className="calendar-grid" aria-label={title}>
        <thead><tr>{weekdays.map(day => <th scope="col" key={day} aria-label={day}>{day.slice(0, 2)}</th>)}</tr></thead>
        <tbody onMouseLeave={() => setHovered('')}>
          {Array.from({ length: 6 }, (_, week) => <tr key={week}>
            {weekdays.map((_, column) => {
              const day = week * 7 + column - offset + 1;
              if (day < 1 || day > count) return <td key={column} onMouseEnter={() => setHovered('')}/>;
              const date = isoDate(monthDate(view, day));
              const status = dateStatus(date, today, season ?? demoSeason);
              const isPickup = date === draft.pickup;
              const selected = isPickup || date === draft.return;
              const inBand = selectionEnd > draft.pickup && date >= draft.pickup && date <= selectionEnd;
              const startsRow = column === 0 || day === 1;
              const endsRow = column === 6 || day === count;
              const cellClasses = [];
              if (inBand) {
                if (isPickup) {
                  if (!endsRow) cellClasses.push('range-pickup');
                } else if (date === selectionEnd) {
                  if (!startsRow) cellClasses.push('range-return');
                } else {
                  cellClasses.push('in-range');
                  if (startsRow) cellClasses.push('range-row-start');
                  if (endsRow) cellClasses.push('range-row-end');
                }
              }
              const end = choosingReturn ? { pickup: draft.pickup, return: date } : { pickup: date, return: shiftDays(date, 1) };
              const unavailable = !validRange(end, today, season ?? demoSeason);
              const stateLabel = selected ? (date === draft.pickup ? copy.pickupState : copy.returnState) :
                inBand && draft.return ? copy.inRange : status === 'past' ? copy.past :
                status === 'off-season' ? copy.offSeason : status === 'outside-window' ? copy.outsideWindow :
                unavailable ? copy.unavailable : '';
              return <td key={column} className={cellClasses.join(' ') || undefined}>
                <button type="button" data-date={date} tabIndex={focused === date ? 0 : -1}
                  className={['calendar-day', status, selected ? 'date-selected' : '', date === previewEnd ? 'preview-end' : ''].join(' ')}
                  aria-current={date === today ? 'date' : undefined} aria-pressed={selected} aria-disabled={unavailable}
                  aria-label={stateLabel ? formatDate(date) + ', ' + stateLabel : formatDate(date)}
                  onClick={() => { setFocused(date); choose(date); }}
                  onFocus={() => setFocused(date)} onKeyDown={event => dayKeys(event, date)}
                  onMouseEnter={() => setHovered(unavailable ? '' : date)}>
                  <span className="calendar-day-face">{day}</span>
                </button>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>;
  }

  return <>
    {(['pickup', 'return'] as const).map(field => <div className="trip-date" key={field}>
      <button type="button" className="control date-trigger" aria-haspopup="dialog" aria-expanded={activeField === field}
        aria-controls={open ? id : undefined} disabled={disabled || !season} onClick={event => show(field, event.currentTarget)}>
        <span className={field === 'return' ? 'date-icon date-icon-return' : 'date-icon'}><Icon name="calendar" size={18}/></span>
        <span className="control-copy">
          <span className="control-label">{copy[field]}</span>
          <span className="control-value">{value[field] ? formatDate(value[field]) : copy.select}</span>
        </span>
      </button>
      {timeControl?.(field)}
    </div>)}
    {open && createPortal(<dialog ref={dialog} id={id} className="calendar-dialog" lang={language} aria-labelledby={id + '-title'}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="calendar-content">
        <div className="calendar-header">
          <div><h2 id={id + '-title'}>{copy.title}</h2>
            <p aria-live="polite">{choosingReturn ? copy.chooseReturn : selectedDuration ? copy.review : copy.choosePickup}</p></div>
          <button type="button" className="icon-button" onClick={close} aria-label={copy.close}><Icon name="close"/></button>
        </div>
        <div className="calendar-navigation">
          <button type="button" className="icon-button" disabled={month === minMonth} onClick={() => changeMonth(month - 1)} aria-label={copy.previous}><Icon name="left" size={18}/></button>
          <Dropdown compact label={copy.month} options={monthOptions} value={String(month % 12)} onChange={value => changeMonth(Math.floor(month / 12) * 12 + Number(value))}/>
          <Dropdown compact label={copy.year} options={Array.from({ length: endYear - startYear + 1 }, (_, i) => ({
            value: String(startYear + i), label: String(startYear + i),
          }))} value={String(Math.floor(month / 12))} onChange={value => changeMonth(Number(value) * 12 + month % 12)}/>
          <button type="button" className="icon-button" disabled={month === maxMonth} onClick={() => changeMonth(month + 1)} aria-label={copy.next}><Icon name="right" size={18}/></button>
        </div>
        <div className="calendar-months">{renderMonth(month)}{renderMonth(month + 1)}</div>
        <div className="calendar-footer">
          <div aria-live="polite">
            <strong>{selectedDuration || (draft.pickup ? formatDate(draft.pickup) : copy.range)}</strong>
            <p>{selectedDuration ? formatDate(draft.pickup) + ' – ' + formatDate(draft.return) :
              (season?.enabled ? copy.season + ' · ' + formatShortDate(currentYear + '-' + season.start_mmdd) +
              ' – ' + formatShortDate(currentYear + '-' + season.end_mmdd) : (language === 'is' ? 'Leiga allt árið' : 'Year-round rentals'))}</p>
          </div>
          <div className="calendar-actions">
            {draft.pickup && <button type="button" className="button text" onClick={() => {
              setDraft({ pickup: '', return: '' });
              setChoosingReturn(false);
              setHovered('');
              dialog.current?.querySelector<HTMLButtonElement>('[data-date="' + focused + '"]')?.focus();
            }}>{copy.clear}</button>}
            <button type="button" className="button primary" disabled={!validRange(draft, today, season ?? demoSeason)}
              onClick={() => { onChange(draft); close(); }}>{copy.apply}</button>
          </div>
        </div>
      </div>
    </dialog>, document.body)}
  </>;
}
