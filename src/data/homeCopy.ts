import type { CamperLanguage } from './camperCopy';

export const homeHeroCopy: Record<CamperLanguage, {
  title: [string, string];
  subtitle: string;
}> = {
  en: {
    title: ['4×4 camper rentals', 'in Iceland'],
    subtitle: 'Fully equipped 4×4 campers for your Iceland adventure.',
  },
  is: {
    title: ['4×4 húsbílaleiga', 'á Íslandi'],
    subtitle: 'Fullbúnir fjórhjóladrifnir húsbílar fyrir ferðalagið um Ísland.',
  },
};
