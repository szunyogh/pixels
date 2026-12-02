import { Fragment } from "react";
import { NavLink } from "react-router";
import "../theme/footer.widget.css";

const LINKS = [
    { to: "/impresszum", label: "Impresszum" },
    { to: "/aszf", label: "ASZF" },
    { to: "/adatvedelem", label: "Adatvédelem" },
] as const;

export default function Footer() {
    return (
        <footer className="footer">
            {LINKS.map(({ to, label }, i) => (
                <Fragment key={to}>
                    {i > 0 && " · "}
                    <NavLink to={to} className="footer__link">
                        {label}
                    </NavLink>
                </Fragment>
            ))}
        </footer>
    );
}
