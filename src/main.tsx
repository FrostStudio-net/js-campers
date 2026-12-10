import React, {useLayoutEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Header,Footer} from './components/Layout';
import {Home} from './pages/Home';
import {Campers} from './pages/Campers';
import {camperCopy,camperLanguage,saveCamperLanguage,type CamperLanguage} from './data/camperCopy';
import {Explore} from './pages/Explore';
import {About,FAQ,Contact} from './pages/Info';
import {Book} from './pages/Book';
import {ButtonLink,PageIntro} from './components/UI';
import { AvailabilityProvider } from './data/availability';
import './styles.css';
const path=window.location.pathname.replace(/\/+$/,'')||'/';
const routes:Record<string,{title:string;component:React.ComponentType}>={'/':{title:'Camper rentals in Iceland',component:Home},'/campers':{title:camperCopy.en.title,component:Campers},'/explore':{title:'Explore Iceland',component:Explore},'/about':{title:'About us',component:About},'/faq':{title:'FAQ',component:FAQ},'/contact':{title:'Contact',component:Contact},'/book':{title:'Request a quote',component:Book}};
const selected=routes[path];
function NotFound(){return <><PageIntro title="Page not found" description="This page is not part of the website preview."/><ButtonLink to="/">Back to homepage</ButtonLink></>;}
const Page=selected?.component||NotFound;
function App() {
  const [language, setLanguage] = useState(camperLanguage);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const title = path === '/campers' ? camperCopy[language].title : selected?.title;
    document.title = `${title || 'Page not found'} | JS Campers`;
  }, [language]);

  function changeLanguage(next: CamperLanguage) {
    if (next === language) return;
    saveCamperLanguage(next);
    setLanguage(next);
  }

  const layout = path === '/' ? ' page-shell-home' : '';
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div id="top"/>
    <Header path={path} language={language} onLanguageChange={changeLanguage}/>
    <main id="main" className={'page-shell' + layout} lang={path === '/' || path === '/campers' ? undefined : 'en'}><Page/></main>
    <Footer/>
  </>;
}
createRoot(document.getElementById('root')!).render(<AvailabilityProvider><App/></AvailabilityProvider>);
if(window.location.hash){window.addEventListener('load',()=>document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView(),{once:true});}
