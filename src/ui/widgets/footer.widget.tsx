import { StatelessComponent } from "ctrl-state";
import { Fragment } from "react";
import { Translation } from "react-i18next";
import { NavLink } from "react-router";
import "../theme/footer.widget.css";

const LINKS = [
    { to: "/impresszum", key: "footer.imprint" },
    { to: "/aszf", key: "footer.terms" },
    { to: "/adatvedelem", key: "footer.privacy" },
] as const;

export default class Footer extends StatelessComponent {
    override build() {
        return (
            <Translation>
                {(t) => (
                    <footer className="footer">
                        <nav className="footer__links">
                            {LINKS.map(({ to, key }, index) => (
                                <Fragment key={to}>
                                    {index > 0 && <span aria-hidden="true">·</span>}
                                    <NavLink to={to} className="footer__link">
                                        {t(key)}
                                    </NavLink>
                                </Fragment>
                            ))}
                        </nav>

                        <div className="legal-footer">
                            <span className="hint">
                                © {new Date().getFullYear()} Pixels · {t("footer.rights", "Minden jog fenntartva.")}
                            </span>
                        </div>
                    </footer>
                )}
            </Translation>
        );
    }
}
