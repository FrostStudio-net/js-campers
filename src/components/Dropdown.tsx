import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './UI';

type Option<T extends string> = { value: T; label: string };
type Props<T extends string> = {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
  icon?: string;
  displayValue?: string;
};

export function Dropdown<T extends string>({ label, options, value, onChange, compact, icon, displayValue }: Props<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const search = useRef({ text: '', time: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState<CSSProperties>({});
  const selected = options.findIndex(option => option.value === value);

  useLayoutEffect(() => {
    if (!open) return;
    function positionList() {
      const rect = trigger.current!.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, 142), window.innerWidth - 16);
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;
      const flip = below < 248 && above > below;
      setPosition({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
        width, maxHeight: Math.min(252, Math.max(42, (flip ? above : below) - 12)),
        ...(flip ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
      });
    }
    positionList();
    window.addEventListener('resize', positionList);
    window.addEventListener('scroll', positionList, true);
    return () => {
      window.removeEventListener('resize', positionList);
      window.removeEventListener('scroll', positionList, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      const target = event.target as Node;
      if (!trigger.current?.contains(target) && !list.current?.contains(target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  useEffect(() => {
    const menu = list.current;
    const option = menu?.children[active] as HTMLElement | undefined;
    if (!menu || !option) return;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    const bottom = option.offsetTop + option.offsetHeight;
    if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
  }, [open, active]);

  function choose(index: number) {
    onChange(options[index].value);
    setOpen(false);
  }

  function start(index = Math.max(0, selected)) {
    trigger.current?.focus();
    search.current = { text: '', time: 0 };
    setActive(index);
    setOpen(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      event.preventDefault();
      const last = options.length - 1;
      const index = key === 'Home' ? 0 : key === 'End' ? last :
        Math.max(0, Math.min(last, open ? active + (key === 'ArrowDown' ? 1 : -1) : selected));
      if (open) setActive(index);
      else start(index);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(active);
      else start();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const prefix = now - search.current.time < 650 ? search.current.text : '';
      const query = prefix + key.toLowerCase();
      const index = options.findIndex(option => option.label.toLowerCase().startsWith(query));
      if (index >= 0) {
        event.preventDefault();
        if (open) setActive(index);
        else start(index);
      }
      search.current = { text: query, time: now };
    }
  }

  return <div className={compact ? 'dropdown compact-dropdown' : 'dropdown'}>
    <button ref={trigger} type="button" className="control dropdown-trigger" role="combobox"
      aria-label={label} aria-describedby={id + "-value"} aria-expanded={open} aria-controls={open ? id : undefined}
      aria-activedescendant={open ? id + '-' + active : undefined}
      onClick={() => open ? setOpen(false) : start()} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}>
      {icon && <Icon name={icon} size={18}/>}
      <span className="control-copy">
        {!compact && <span className="control-label">{label}</span>}
        <span className="control-value" id={id + "-value"} aria-label={options[selected]?.label}>{displayValue ?? options[selected]?.label}</span>
      </span>
      <Icon name="down" size={15}/>
    </button>
    {open && createPortal(<ul id={id} ref={list} role="listbox" lang={trigger.current?.closest('[lang]')?.getAttribute('lang') ?? undefined} aria-label={label} className="dropdown-options" style={position}
      onPointerDown={event => event.preventDefault()}>
      {options.map((option, index) => <li id={id + '-' + index} key={option.value} role="option"
        aria-selected={value === option.value} className={active === index ? 'active' : undefined}
        onPointerMove={event => { if (event.pointerType === 'mouse') setActive(index); }}
        onClick={() => choose(index)}>
        {option.label}{value === option.value && <Icon name="check" size={17}/>}
      </li>)}
    </ul>, trigger.current?.closest('dialog, [data-dropdown-layer]') ?? document.body)}
  </div>;
}
