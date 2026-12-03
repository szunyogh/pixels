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
            {LINKS.map(({ to, key }, i) => (
                <Fragment key={to}>
                    {i > 0 && " · "}
                    <NavLink to={to} className="footer__link">
                        {t(key)}
                    </NavLink>
                </Fragment>
            ))}
        </footer>
    );
}