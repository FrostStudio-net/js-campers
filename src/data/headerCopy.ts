import type { CamperLanguage } from './camperCopy';

export const mobileMenuCopy: Record<CamperLanguage, {
  open: string;
  close: string;
  navigation: string;
  links: [string, string, string, string, string, string];
  quote: string;
  phone: string;
  email: string;
  switchLanguage: string;
  map: string;
}> = {
  en: {
    open: 'Open menu',
    close: 'Close menu',
    navigation: 'Mobile navigation',
    links: ['Home', 'Our campers', 'Explore Iceland', 'About us', 'FAQ', 'Contact'],
    quote: 'Get a quote',
    phone: 'Call +354 849 0012',
    email: 'Email js@js.is',
    switchLanguage: 'Switch language to Icelandic (Íslenska)',
    map: 'View Valhallarbraut 891, Keflavík on a map',
  },
  is: {
    open: 'Opna valmynd',
    close: 'Loka valmynd',
    navigation: 'Valmynd',
    links: ['Forsíða', 'Húsbílarnir okkar', 'Skoða Ísland', 'Um okkur', 'Algengar spurningar', 'Hafðu samband'],
    quote: 'Fá tilboð',
    phone: 'Hringja í +354 849 0012',
    email: 'Senda tölvupóst á js@js.is',
    switchLanguage: 'Skipta yfir á ensku (English)',
    map: 'Skoða Valhallarbraut 891, Keflavík á korti',
  },
};
