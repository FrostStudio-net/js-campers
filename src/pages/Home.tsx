import React from 'react';
import {photos} from '../data/images';
import {Picture,Icon,Feature,ButtonLink} from '../components/UI';
import {QuoteBar} from '../components/QuoteBar';
import {FinalCTA} from '../components/Layout';
import {Testimonials} from '../components/Testimonials';
import {camperCopy,camperLanguage} from '../data/camperCopy';
import {homeHeroCopy} from '../data/homeCopy';
const homeFeatures = [
 {title:'Our campers', description:'Explore Iceland with a fully equipped Toyota Hilux 4×4 and a comfortable camper cabin.',
  link:'Explore our campers', href:'/campers', photo:photos.exterior},
 {title:'Rental information', description:'Everything you need to know about collecting, renting and returning your camper.',
  link:'Rental information', href:'/faq#faq-2', photo:photos.exterior2},
];
export function Home(){
 const language=camperLanguage();
 const copy=homeHeroCopy[language];
 return <>
 <section className="hero" aria-labelledby="homepage-title">
  <div className="hero-card">
   <div className="hero-photo"><Picture photo={photos.homepageHero} eager/></div>
   <div className="hero-content" lang={language}>
    <h1 id="homepage-title">{copy.title[0]} <br/>{copy.title[1]}</h1>
   </div>
  </div>
  <div className="hero-booking" lang={language}>
   <QuoteBar language={language} label={camperCopy[language].quote}/>
  </div>
 </section>
 <div className="trust-strip"><Feature icon="shield">Icelandic rental company</Feature><Feature icon="car">Fully equipped 4×4 campers</Feature><Feature icon="headset">Local support</Feature><Feature icon="pin">Pick-up near Keflavík</Feature></div>
 <section className="home-overview" aria-label="Campers and rental information">
  {homeFeatures.map(({ title, description, link, href, photo }) =>
   <article className="camper-preview" key={href}>
    <a href={href} className="camper-preview-image" aria-label={link}><Picture photo={photo}/></a>
    <div className="camper-preview-copy">
     <h2>{title}</h2>
     <p>{description}</p>
     <ButtonLink to={href} variant="outline">{link}</ButtonLink>
    </div>
   </article>
  )}
 </section>
 <section className="home-interior content-section"><div className="interior-pictures"><a className="interior-main" href="/campers#interior"><Picture photo={photos.interior}/></a><a href="/campers#interior"><Picture photo={photos.kitchen}/></a><a href="/campers#interior"><Picture photo={photos.seating}/></a></div><div className="interior-copy"><h2>Take a look inside</h2><p>Space to sleep, cook and relax at the end of a day exploring Iceland.</p><div className="interior-features"><Feature icon="bed">Comfortable sleeping area</Feature><Feature icon="pot">Equipped kitchen</Feature><Feature icon="heat">Cabin heating</Feature></div><ButtonLink to="/campers#interior" variant="outline">Interior & equipment</ButtonLink></div></section>
 <Testimonials/>
 <section className="home-info content-section"><div className="history"><div className="history-year">Since 1994</div><h2>A local team, here for your trip</h2><p>JS Campers specialises in 4×4 truck campers. Contact our team for practical information, rental arrangements and advice before you arrive.</p><ButtonLink to="/about" variant="text">About JS Campers <Icon name="right" size={18}/></ButtonLink></div><div className="home-faq"><h2>Good to know</h2>{[['How do I make a reservation?','Choose your travel dates and request a quote. The team will confirm availability and rental arrangements.'],['Where do I collect the camper?','JS Campers is based near Keflavík. Contact the team to arrange collection.'],['What is included?','The camper has sleeping facilities, kitchen equipment and heating. Confirm the exact equipment with the team.']].map(([q,a])=><details key={q}><summary>{q}<Icon name="plus" size={18}/></summary><p>{a}</p></details>)}<a className="small-link" href="/faq">All frequently asked questions <Icon name="right" size={16}/></a></div></section><FinalCTA/>
 </>;}
