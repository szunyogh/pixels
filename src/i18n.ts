import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import hu from "./locales/hu.json";
import en from "./locales/en.json";
import de from "./locales/de.json";
import fr from "./locales/fr.json";
import es from "./locales/es.json";

export const LANGUAGES = [
    { code: "hu", label: "Magyar" },
    { code: "en", label: "English" },
    { code: "de", label: "Deutsch" },
    { code: "fr", label: "Français" },
    { code: "es", label: "Español" },
] as const;

i18n.on("languageChanged", (lng) => {
    document.documentElement.lang = lng;
});

i18n.use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            hu: { translation: hu },
            en: { translation: en },
            de: { translation: de },
            fr: { translation: fr },
            es: { translation: es },
        },
        supportedLngs: LANGUAGES.map((l) => l.code),
        load: "languageOnly",
        fallbackLng: "en",
        interpolation: { escapeValue: false },
        detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
    });

export default i18n;