import Constants from 'helpers/Constants';
import enTranslations from 'config/translations_en.json';
import arTranslations from 'config/translations_ar.json';

const translations: Record<'en' | 'ar', Record<string, string>> = {
  en: enTranslations,
  ar: arTranslations,
};

/** Looks up `key` in the active language's JSON dictionary; `%0`, `%1`, ... are replaced by `operator`, in order. */
const translate = (key: keyof typeof enTranslations, ...operator: string[]): string => {
  const label = translations[Constants.language]?.[key] ?? key;
  return operator.reduce((acc, value, index) => acc.replace(`%${index}`, value), label);
};

export default translate;
