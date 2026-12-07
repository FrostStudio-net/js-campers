export type CamperLanguage = 'en' | 'is';

const languageStorageKey = 'js-campers-language';

export function camperLanguage(): CamperLanguage {
  const query = new URLSearchParams(window.location.search).get('lang');
  if (query === 'en' || query === 'is') return query;
  try {
    return window.localStorage.getItem(languageStorageKey) === 'is' ? 'is' : 'en';
  } catch {
    return 'en';
  }
}

export function saveCamperLanguage(language: CamperLanguage) {
  const url = new URL(window.location.href);
  if (language === 'is') url.searchParams.set('lang', language);
  else url.searchParams.delete('lang');
  window.history.replaceState(window.history.state, '', url);
  try {
    window.localStorage.setItem(languageStorageKey, language);
  } catch {
    if (language === 'en') {
      url.searchParams.set('lang', language);
      window.history.replaceState(window.history.state, '', url);
    }
  }
}

const english = {
  title: 'The JS Camper',
  intro: 'A Toyota Hilux 4×4 with an equipped camper cabin for sleeping and cooking on the road in Iceland.',
  navigation: 'Camper sections',
  overview: 'Overview',
  equipment: 'Equipment',
  specifications: 'Specifications',
  floorPlan: 'Floor plan',
  sleeping: 'The two-bed cabin sleeps up to three adults or two adults and two children. Ask JS Campers to confirm the layout for your group.',
  quote: 'Get a quote',
  contact: 'Contact us',
  gallery: 'Camper photos',
  viewPhotos: 'View all photos',
  filters: 'Filter photos',
  all: 'All',
  exterior: 'Exterior',
  interior: 'Interior',
  previousPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  closeGallery: 'Close gallery',
  photoCount: (current: number, total: number) => `${current} of ${total}`,
  photoNote: 'Illustrative photos',
  photoLabels: ['Camper in the Icelandic landscape', 'Front view', 'Side profile', 'Camper in Iceland',
    'Sleeping and dining area', 'Kitchen', 'Seating'],
  facts: [['4×4', 'Toyota Hilux'], ['5 seats', 'Travel seats'], ['2 beds', 'Camper cabin'], ['40 L', 'Fresh water']],
  gear: [
    ['Kitchen', 'Gas stove, refrigerator, cookware and tableware.'],
    ['Sleeping', 'Two beds, with bedding, pillows, blankets and towels.'],
    ['Heating', 'Gas heater in the camper cabin.'],
    ['Water', 'Sink with tap and a 40-litre fresh water tank.'],
    ['Electricity', '220 V external connection. The refrigerator can run on gas or battery power.'],
    ['Driving and storage', 'Diesel 4×4. Ask us about space for luggage and bulky equipment.'],
  ],
  specs: [
    ['Vehicle', 'Toyota Hilux 4×4 pickup with camper cabin'], ['Fuel', 'Diesel'],
    ['Travel seats', '5 registered seats'], ['Transmission', 'Manual or automatic on request'],
  ],
  specNote: 'Confirm equipment and transmission with JS Campers for your rental.',
  specSource: 'Published camper specifications',
};
export const camperCopy: Record<CamperLanguage, typeof english> = {
  en: english,
  is: {
    title: 'JS húsbíllinn',
    intro: 'Toyota Hilux 4×4 með útbúnum svefn- og eldunaraðstöðu fyrir ferðalög um Ísland.',
    navigation: 'Upplýsingar um húsbílinn',
    overview: 'Yfirlit',
    equipment: 'Búnaður',
    specifications: 'Tæknilýsing',
    floorPlan: 'Grunnmynd',
    sleeping: 'Í húsbílnum eru tvö rúm fyrir allt að þrjá fullorðna eða tvo fullorðna og tvö börn. Hafðu samband við JS Campers til að staðfesta svefnaðstöðuna fyrir þinn hóp.',
    quote: 'Fá tilboð',
    contact: 'Hafðu samband',
    gallery: 'Myndir af húsbílnum',
    viewPhotos: 'Sjá allar myndir',
    filters: 'Sía myndir',
    all: 'Allar',
    exterior: 'Að utan',
    interior: 'Að innan',
    previousPhoto: 'Fyrri mynd',
    nextPhoto: 'Næsta mynd',
    closeGallery: 'Loka myndasafni',
    photoCount: (current, total) => `${current} af ${total}`,
    photoNote: 'Myndir til skýringar',
    photoLabels: ['Húsbíll í íslensku landslagi', 'Séð að framan', 'Séð frá hlið', 'Húsbíll á Íslandi',
      'Svefn- og borðaðstaða', 'Eldhús', 'Setuaðstaða'],
    facts: [['4×4', 'Toyota Hilux'], ['5 sæti', 'Farþegasæti'], ['2 rúm', 'Húsbíll'], ['40 L', 'Ferskvatn']],
    gear: [
      ['Eldhús', 'Gashella, ísskápur, eldunaráhöld og borðbúnaður.'],
      ['Svefnaðstaða', 'Tvö rúm með rúmfötum, koddum, teppum og handklæðum.'],
      ['Upphitun', 'Gashitari í húsbílnum.'],
      ['Vatn', 'Vaskur með krana og 40 lítra ferskvatnstankur.'],
      ['Rafmagn', '220 V tenging fyrir utanaðkomandi rafmagn. Ísskápurinn gengur fyrir gasi eða rafhlöðu.'],
      ['Akstur og geymsla', 'Fjórhjóladrifinn dísilbíll. Hafðu samband varðandi pláss fyrir farangur og fyrirferðarmikinn búnað.'],
    ],
    specs: [
      ['Ökutæki', 'Toyota Hilux 4×4 pallbíll með húsi'], ['Eldsneyti', 'Dísilolía'],
      ['Farþegasæti', '5 skráð sæti'], ['Skipting', 'Beinskiptur eða sjálfskiptur samkvæmt ósk'],
    ],
    specNote: 'Staðfestu búnað og skiptingu fyrir leiguna hjá JS Campers.',
    specSource: 'Birt tæknilýsing húsbílsins',
  },
};
