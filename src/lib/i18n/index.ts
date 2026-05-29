import { ru } from "./ru";
import { en } from "./en";

/** Active interface language is Russian; English is kept as a future locale. */
export type Locale = "ru" | "en";

export const defaultLocale: Locale = "ru";

/** Russian is the source of truth for the dictionary shape. */
export type Dictionary = typeof ru;

const dictionaries: Record<Locale, Dictionary> = {
  ru,
  // en mirrors the same structure; literal string types differ, hence the cast.
  en: en as unknown as Dictionary,
};

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}
