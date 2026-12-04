import { Fragment } from "react";
import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import "../theme/footer.widget.css";

const LINKS = [
    { to: "/impresszum", key: "footer.imprint" },
    { to: "/aszf", key: "footer.terms" },
    { to: "/adatvedelem", key: "footer.privacy" },
] as const;

export default function Footer() {
    const { t } = useTranslation();

    return (
        <footer className="footer">
            <nav className="footer__links">
                {LINKS.map(({ to, key }, i) => (
                    <Fragment key={to}>
                        {i > 0 && <span>·</span>}
                        <NavLink to={to} className="footer__link">
                            {t(key)}
                        </NavLink>
                    </Fragment>
                ))}
            </nav>

            <div className="legal-footer">
                <span className="hint">
                    © {new Date().getFullYear()} Pixels · Minden jog fenntartva.
                </span>
            </div>
        </footer>
    );
}
