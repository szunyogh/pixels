import { ConsumerStatefulComponent, type ComponentRef } from "ctrl-state";
import { Translation } from "react-i18next";
import { CloseIcon } from "../../../assets/icons";
import { purchaseController } from "../../../controllers/purchase/purchase.controller";
import PurchaseForm from "./purchase_form.widget";
import "../../theme/purchase/purchase_drawer.widget.css";

export default class PurchaseDrawer extends ConsumerStatefulComponent {
    override initState() {
        window.addEventListener("keydown", this.onKeyDown);
    }

    override dispose() {
        window.removeEventListener("keydown", this.onKeyDown);
    }

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing) {
            this.close();
        }
    };

    private readonly close = () => {
        const purchase = this.ref.read(purchaseController);
        if (purchase.state.open && !purchase.state.paying) purchase.close(false);
    };

    override consume(ref: ComponentRef) {
        const open = ref.watch(purchaseController.select((s) => s.open));
        const paying = ref.watch(purchaseController.select((s) => s.paying));

        return (
            <Translation>
                {(t) => (
                    <aside
                        role="dialog"
                        aria-label={t("drawer.title")}
                        aria-hidden={!open}
                        inert={!open}
                        className={open ? "purchase-drawer purchase-drawer--open" : "purchase-drawer"}
                    >
                        <div className="purchase-drawer__header">
                            <strong className="purchase-drawer__title">{t("drawer.title")}</strong>
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={this.close}
                                disabled={paying}
                                aria-label={t("drawer.close")}
                            >
                                <CloseIcon />
                            </button>
                        </div>

                        {open && <PurchaseForm />}
                    </aside>
                )}
            </Translation>
        );
    }
}
