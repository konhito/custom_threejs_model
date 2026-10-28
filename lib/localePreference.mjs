export const locales = ['en', 'es', 'zh', 'fr', 'de', 'it'];
export const defaultLocale = 'en';

export function resolveLocale(savedLocale, browserLanguages = []) {
  if (locales.includes(savedLocale)) return savedLocale;
  for (const language of browserLanguages) {
    const locale = language.toLowerCase().split(/[-_]/)[0];
    if (locales.includes(locale)) return locale;
  }
  return defaultLocale;
}
