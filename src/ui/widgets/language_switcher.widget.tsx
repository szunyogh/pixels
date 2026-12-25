import { StatelessComponent } from "ctrl-state";
import { Translation } from "react-i18next";
import { LANGUAGES } from "../../i18n";

export default class LanguageSwitcher extends StatelessComponent {
    override build() {
        return (
            <Translation>
                {(t, { i18n }) => (
                    <select
                        className="language-switcher"
                        aria-label={t("language.label")}
                        value={i18n.resolvedLanguage ?? i18n.language}
                        onChange={(event) => void i18n.changeLanguage(event.currentTarget.value)}
                    >
                        {LANGUAGES.map(({ code, label }) => (
                            <option key={code} value={code}>
                                {label}
                            </option>
                        ))}
                    </select>
                )}
            </Translation>
        );
    }
}
