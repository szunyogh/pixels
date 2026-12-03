import { useRead, useSelect } from "ctrl-state";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { CloseIcon } from "../../../assets/icons";
import PurchaseForm from "./purchase_form.widget";
import { useEffect } from "react";
import "../../theme/purchase/purchase_drawer.widget.css";
import { useTranslation } from "react-i18next";

function useEscapeKey(active: boolean, handler: () => void) {
    useEffect(() => {
        if (!active) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") handler();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [active, handler]);
}

export default function PurchaseDrawer() {
    const purchase = useRead(PurchaseController);
    const open = useSelect(PurchaseController, (s) => s.open);

    useEscapeKey(open, () => purchase.close(false));

    const { t } = useTranslation();

    return (
        <aside
            role="dialog"
            aria-label={t("drawer.title")}
            aria-hidden={!open}
            className={`purchase-drawer${open ? " purchase-drawer--open" : ""}`}
        >
            <div className="purchase-drawer__header">
                <strong className="purchase-drawer__title">{t("drawer.title")}</strong>
                <button className="icon-btn" onClick={() => purchase.close(false)} aria-label={t("drawer.close")}>
                    <CloseIcon />
                </button>
            </div>

            <PurchaseForm />
        </aside>
    );
}
