import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent} from 'react';
import {Icon,ButtonLink} from './UI';
import {Dropdown} from './Dropdown';
import type {CamperLanguage} from '../data/camperCopy';
import {mobileMenuCopy} from '../data/headerCopy';

const languageOptions = [{value: 'en', label: 'English'}, {value: 'is', label: 'Íslenska'}] as const;

function LanguageMenu({language, onChange}: {language: CamperLanguage; onChange: (language: CamperLanguage) => void}) {
 return <Dropdown compact label={language === 'is' ? 'Tungumál' : 'Language'} icon="globe"
   displayValue={language.toUpperCase()} value={language} options={languageOptions} onChange={onChange}/>;
}
const links=[['/campers','Our campers'],['/explore','Explore Iceland'],['/about','About us'],['/faq','FAQ']];
const mobileRoutes = ['/', ...links.map(([to]) => to), '/contact'];
const menuCloseDuration = 280;
const reducedMenuDuration = 150;

// Matches the shared mobile header breakpoint in styles.css.
const compactQuery = '(width < 768px)';

export function Header({path, language, onLanguageChange}: {
 path: string; language: CamperLanguage; onLanguageChange: (language: CamperLanguage) => void;
}) {
 const [compact, setCompact] = useState(() => window.matchMedia(compactQuery).matches);
 const [menu, setMenu] = useState<'closed' | 'open' | 'closing'>('closed');
 const [menuTop, setMenuTop] = useState<number>();
 const header = useRef<HTMLElement>(null);
 const toggle = useRef<HTMLButtonElement>(null);
 const panel = useRef<HTMLElement>(null);
 const scrollPosition = useRef({x: 0, y: 0, width: 0});
 const copy = mobileMenuCopy[language];
 const nextLanguage = language === 'is' ? 'en' : 'is';
 const mounted = menu !== 'closed';

 useLayoutEffect(() => {
  if (!mounted || !header.current?.parentElement) return;
  const siblings = Array.from(header.current.parentElement.children)
   .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== header.current);
  const previousInert = siblings.map(element => element.inert);
  siblings.forEach(element => { element.inert = true; });

  const {x, y, width} = scrollPosition.current;
  const body = document.body;
  const root = document.documentElement;
  const previousBody = {
   position: body.style.position, top: body.style.top, left: body.style.left,
   width: body.style.width, overflow: body.style.overflow,
  };
  const previousOverflow = root.style.overflow;
  root.style.overflow = 'hidden';
  Object.assign(body.style, {position: 'fixed', top: `-${y}px`, left: `-${x}px`, width: '100%', overflow: 'hidden'});
  const growth = body.getBoundingClientRect().width - width;
  if (growth > 0) body.style.width = `calc(100% - ${growth}px)`;

  return () => {
   siblings.forEach((element, index) => { element.inert = previousInert[index]; });
   Object.assign(body.style, previousBody);
   root.style.overflow = previousOverflow;
   window.scrollTo({left: x, top: y, behavior: 'instant'});
  };
 }, [mounted]);

 useLayoutEffect(() => {
  if (!panel.current) return;
  panel.current.inert = menu !== 'open';
  if (menu === 'open') panel.current.querySelector<HTMLAnchorElement>('a')?.focus({preventScroll: true});
 }, [menu]);

 useEffect(() => {
  if (menu !== 'closing') return;
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? reducedMenuDuration : menuCloseDuration;
  const timer = window.setTimeout(() => setMenu('closed'), duration + 40);
  return () => window.clearTimeout(timer);
 }, [menu]);

 useEffect(() => {
  const viewport = window.matchMedia(compactQuery);
  const update = () => {
   setCompact(viewport.matches);
   if (!viewport.matches) {
    if (panel.current?.contains(document.activeElement) || document.activeElement === toggle.current) {
     header.current?.querySelector<HTMLElement>('.brand')?.focus({preventScroll: true});
    }
    setMenu('closed');
   }
  };
  viewport.addEventListener('change', update);
  return () => viewport.removeEventListener('change', update);
 }, []);

 useEffect(() => {
  setMenu('closed');
  const onRestore = (event: PageTransitionEvent) => { if (event.persisted) setMenu('closed'); };
  window.addEventListener('pageshow', onRestore);
  return () => window.removeEventListener('pageshow', onRestore);
 }, [path]);

 function open() {
  scrollPosition.current = {
   x: Math.max(0, window.scrollX), y: Math.max(0, window.scrollY),
   width: document.body.getBoundingClientRect().width,
  };
  const bottom = header.current?.getBoundingClientRect().bottom;
  setMenuTop(bottom === undefined ? undefined : Math.max(0, bottom));
  setMenu('open');
 }

 function close() {
  toggle.current?.focus({preventScroll: true});
  setMenu('closing');
 }

 function navigate(event: MouseEvent<HTMLAnchorElement>) {
  if (menu !== 'open' || event.defaultPrevented || event.button !== 0 ||
     event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.currentTarget;
  if (link.origin === window.location.origin && link.pathname === path && !link.search && !link.hash) {
   event.preventDefault();
  }
  close();
 }

 function handleKeys(event: KeyboardEvent<HTMLElement>) {
  if (menu !== 'open') return;
  if (event.key === 'Escape') {
   event.preventDefault();
   close();
  } else if (event.key === 'Tab') {
   const items = Array.from(header.current?.querySelectorAll<HTMLElement>(
    '.brand, .menu-toggle, .mobile-nav a[href], .mobile-nav button'
   ) ?? []);
   const boundary = event.shiftKey ? items[0] : items.at(-1);
   if (document.activeElement === boundary) {
    event.preventDefault();
    (event.shiftKey ? items.at(-1) : items[0])?.focus();
   }
  }
 }

 const desktopNav = <nav className="desktop-nav" aria-label="Main navigation">
  {links.map(([to,label])=><a href={to} key={to} aria-current={path===to?'page':undefined}>{label}</a>)}
 </nav>;
 const navUtilities = <>
  <div className="language"><LanguageMenu language={language} onChange={onLanguageChange}/></div>
 </>;

 return <header className="header" ref={header} data-compact={compact} data-menu={menu} onKeyDown={handleKeys}
  style={menuTop === undefined ? undefined : {'--mobile-panel-top': `${menuTop}px`} as CSSProperties}>
  {mounted && <div className="mobile-menu-backdrop" aria-hidden="true" onClick={menu === 'open' ? close : undefined}/>}
  <div className="nav-inner">
   <a href="/" className="brand" onClick={navigate} aria-label="JS Campers home" aria-current={path === '/' ? 'page' : undefined}><img src="/images/logo-dark.webp" alt="JS Campers"/></a>
   <div className="header-links">{desktopNav}{navUtilities}</div>
   <div className="nav-actions">
    <a href="/contact" className="button contact-link" aria-current={path === '/contact' ? 'page' : undefined}>Contact</a>
    <button ref={toggle} type="button" className="menu-toggle" aria-label={menu === 'open' ? copy.close : copy.open}
     aria-expanded={menu === 'open'} aria-controls="mobile-nav"
     onClick={() => menu === 'open' ? close() : menu === 'closed' && open()}>
     <span className="menu-icon" aria-hidden="true"><span/><span/></span>
    </button>
   </div>
  </div>
  <nav ref={panel} className="mobile-nav" id="mobile-nav" aria-label={copy.navigation}
   hidden={!mounted} aria-hidden={menu === 'closing' || undefined}
   onAnimationEnd={event => {
    if (menu === 'closing' && event.target === event.currentTarget &&
        (event.animationName === 'mobile-menu-out' || event.animationName === 'mobile-menu-fade-out')) setMenu('closed');
   }}>
   {mounted && <><div className="mobile-nav-links">
    {mobileRoutes.map((to,index)=><a key={to} href={to} aria-current={path === to ? 'page' : undefined}
     tabIndex={menu === 'closing' ? -1 : undefined} onClick={navigate}>{copy.links[index]}</a>)}
   </div>
   <div className="mobile-nav-bottom">
    <a href="/book" className="button primary mobile-quote" aria-current={path === '/book' ? 'page' : undefined} tabIndex={menu === 'closing' ? -1 : undefined}
     onClick={navigate}>{copy.quote}</a>
    <div className="mobile-menu-info">
     <button className="mobile-language-toggle" type="button" aria-label={copy.switchLanguage}
      onClick={() => onLanguageChange(nextLanguage)}>
      <Icon name="globe" size={18}/>
      <span className="mobile-language-labels" aria-hidden="true">
       {languageOptions.map(({value, label}) => <span key={value} lang={value} data-visible={value === nextLanguage}>{label}</span>)}
      </span>
     </button>
     <address>
      <a href="tel:+3548490012" onClick={navigate} aria-label={copy.phone}><Icon name="phone" size={16}/><span>+354 849 0012</span></a>
      <a href="mailto:js@js.is" onClick={navigate} aria-label={copy.email}><Icon name="mail" size={16}/><span>js@js.is</span></a>
      <a href="https://www.google.com/maps/search/?api=1&query=Valhallarbraut+891%2C+Keflav%C3%ADk" onClick={navigate}
       aria-label={copy.map}><Icon name="pin" size={16}/><span>Valhallarbraut 891, Keflavík</span></a>
     </address>
    </div>
   </div></>}
  </nav>
 </header>;
}
export function FinalCTA(){return <section className="final-cta"><div><h2>Planning a trip to Iceland?</h2><p>Tell us your travel dates and we'll help you find the right camper.</p></div><ButtonLink to="/book">Request a quote</ButtonLink></section>;}
export function Footer(){return <footer className="footer"><div className="footer-main"><div className="footer-brand"><a href="/"><img src="/images/logo-dark.webp" alt="JS Campers"/></a><p>4×4 camper rentals in Iceland</p><p>Valhallarbraut 891, Keflavík</p></div><div><h3>Discover</h3>{links.map(([to,label])=><a key={to} href={to}>{label}</a>)}</div><div><h3>Get in touch</h3><a href="tel:+3548490012">+354 849 0012</a><a href="mailto:js@js.is">js@js.is</a><a href="/book">Booking enquiries</a></div><div><h3>Useful links</h3><a href="https://safetravel.is/" target="_blank" rel="noreferrer">SafeTravel</a><a href="https://umferdin.is/en" target="_blank" rel="noreferrer">Road conditions</a><a href="https://vedur.is/" target="_blank" rel="noreferrer">Weather forecast</a></div></div><div className="footer-bottom"><span>© JS Campers</span></div></footer>;}
