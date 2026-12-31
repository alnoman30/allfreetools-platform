/**
 * The languages of the site, each with its own name. The site is written in English for now.
 * Set `ready` once the pages exist in a language, and it can be chosen in the footer.
 */
export const languages: readonly { code: string; name: string; ready?: true }[] = [
  { code: "id", name: "Bahasa Indonesia" },
  { code: "ms", name: "Bahasa Malaysia" },
  { code: "da", name: "Dansk" },
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English", ready: true },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "it", name: "Italiano" },
  { code: "nl", name: "Nederlands" },
  { code: "nb", name: "Norsk (bokmål)" },
  { code: "pl", name: "Polski" },
  { code: "pt", name: "Português" },
  { code: "sv", name: "Svenska" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "tr", name: "Türkçe" },
  { code: "ru", name: "Русский" },
  { code: "uk", name: "Українська" },
  { code: "ar", name: "العربية" },
  { code: "hi", name: "हिन्दी" },
  { code: "th", name: "ภาษาไทย" },
  { code: "ko", name: "한국어" },
  { code: "ja", name: "日本語" },
  { code: "zh-Hans", name: "简体中文" },
  { code: "zh-Hant", name: "繁體中文" },
];
