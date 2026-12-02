import { useRead, useSelect } from "ctrl-state";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { CloseIcon } from "../../../assets/icons";
import PurchaseForm from "./purchase_form.widget";
import { useEffect } from "react";
import "../../theme/purchase/purchase_drawer.widget.css";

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

    return (
        <aside
            role="dialog"
            aria-label="Vásárlás"
            aria-hidden={!open}
            className={`purchase-drawer${open ? " purchase-drawer--open" : ""}`}
        >
            <div className="purchase-drawer__header">
                <strong className="purchase-drawer__title">Vásárlás</strong>
                <button className="icon-btn" onClick={() => purchase.close(false)} aria-label="Bezárás">
                    <CloseIcon />
                </button>
            </div>

            <PurchaseForm />
        </aside>
    );
}
