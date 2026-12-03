import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../../i18n";

export default function LanguageSwitcher() {
    const { t, i18n } = useTranslation();
    return (
        <select
            className="language-switcher"
            aria-label={t("language.label")}
            value={i18n.resolvedLanguage}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
        >
            {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                    {l.label}
                </option>
            ))}
        </select>
    );
}