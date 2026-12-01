export const pages = [
  'index','services','about','contact','booking','dental-fillings','teeth-whitening',
  'oral-surgery','dental-implants','invisalign','doctor-layla-hassan',
  'doctor-omar-kareem','doctor-maya-rahal','doctor-rashid-al-noor',
  'doctor-sana-mehta','doctor-tariq-haddad','privacy-policy','terms-and-conditions'
] as const;
export type PageId = typeof pages[number];
export const pagePath = (id: PageId, lang: 'en' | 'ar') =>
  `${lang === 'ar' ? '/ar' : ''}${id === 'index' ? '/' : `/${id}`}`;
