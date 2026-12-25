import { StateNotifierProvider } from "ctrl-state";
import type { RegionModel } from "../../models/region.model";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "../../utils/constants";
import { BaseController } from "../base";
import { CheckoutResult, PurchaseState } from "./purchase.state";

type LocalPurchase = (reservation: RegionModel, file: File) => boolean;
interface DrawerSession {
    readonly complete: LocalPurchase;
    readonly resolve: (confirmed: boolean) => void;
}

export const purchaseController = new StateNotifierProvider(() => new PurchaseController());

class PurchaseController extends BaseController<PurchaseState> {
    private session: DrawerSession | null = null;
    private disposed = false;

    constructor() {
        super(PurchaseState.initial(null));
    }

    override init(): void {
        if (typeof window === "undefined") return;
        window.addEventListener("pageshow", this.onPageShow);
        const checkoutResult = this.consumeCheckoutResult();
        if (checkoutResult !== null) this.state = this.state.copyWith({ checkoutResult });
    }

    override dispose(): void {
        if (this.disposed) return;
        this.disposed = true;
        if (typeof window !== "undefined") window.removeEventListener("pageshow", this.onPageShow);
        this.settle(false);
        if (this.state.previewUrl) URL.revokeObjectURL(this.state.previewUrl);
    }

    private consumeCheckoutResult(): CheckoutResult | null {
        try {
            const url = new URL(window.location.href);
            const result = url.searchParams.get("checkout");
            if (!result) return null;
            url.searchParams.delete("checkout");
            window.history.replaceState(window.history.state, "", url.href);
            return result === "success" ? CheckoutResult.Succes : CheckoutResult.Cancel;
        } catch (error) {
            console.error("[PurchaseController] Failed to read checkout result", error);
            return null;
        }
    }

    private readonly onPageShow = (event: PageTransitionEvent) => {
        if (event.persisted && this.state.paying) {
            this.state = this.state.copyWith({ paying: false });
        }
    };

    dismissNotice(): void {
        this.state = this.state.copyWith({ checkoutResult: null });
    }

    setReservation(reservation: RegionModel | null): void {
        if (this.disposed) return;
        if (reservation === null && !this.state.paying) {
            this.close(false);
            return;
        }
        this.state = this.state.copyWith({ reservation });
    }

    openDrawer(reservation: RegionModel, complete: LocalPurchase): Promise<boolean> {
        if (this.disposed || this.state.paying) return Promise.resolve(false);

        const previousUrl = this.state.previewUrl;
        const next = PurchaseState.initial(this.state.checkoutResult).copyWith({ reservation, open: true });
        this.settle(false);
        if (previousUrl) URL.revokeObjectURL(previousUrl);

        return new Promise<boolean>((resolve) => {
            this.session = { complete, resolve };
            this.state = next;
        });
    }

    close(confirmed = false): void {
        if (this.disposed || this.state.paying) return;
        this.finish(confirmed);
    }

    private finish(confirmed: boolean): void {
        const { previewUrl } = this.state;
        const next = PurchaseState.initial(this.state.checkoutResult);
        this.settle(confirmed);
        this.state = next;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }

    private settle(confirmed: boolean): void {
        const previous = this.session;
        this.session = null;
        previous?.resolve(confirmed);
    }

    selectFile(file: File): void {
        if (!this.session || this.state.paying) return;
        const problemMessage = this.validateImageFile(file);
        const previousUrl = this.state.previewUrl;
        let previewUrl: string | null = null;

        try {
            if (!problemMessage) previewUrl = URL.createObjectURL(file);
            this.state = this.state.copyWith({
                file: problemMessage ? null : file, previewUrl, problemMessage,
            });
            if (previousUrl) URL.revokeObjectURL(previousUrl);
        } catch (error) {
            if (previewUrl && previewUrl !== this.state.previewUrl) URL.revokeObjectURL(previewUrl);
            console.error("[PurchaseController] Failed to select file", error);
            void this.indicator.error("A fájl feldolgozása nem sikerült.");
        }
    }

    setAcceptedTerms(acceptedTerms: boolean): void {
        if (!this.session || this.state.paying) return;
        this.state = this.state.copyWith({ acceptedTerms });
    }

    async confirm(): Promise<void> {
        const { reservation, file, canSubmit } = this.state;
        const session = this.session;
        if (!session || !canSubmit || !reservation || !file) return;
        if (reservation.expiresAt && Date.now() >= reservation.expiresAt.getTime()) {
            this.finish(false);
            return;
        }

        try {
            this.state = this.state.copyWith({ paying: true });
            const confirmed = session.complete(reservation, file);
            this.finish(confirmed);
        } catch (error) {
            console.error("[PurchaseController] Failed to confirm purchase", error);
            this.state = this.state.copyWith({ paying: false });
            void this.indicator.error(error instanceof TypeError ? "errors.serverUnreachable" : "errors.unknown");
        }
    }

    private validateImageFile(file: Pick<File, "type" | "size">): string | null {
        if (!ALLOWED_IMAGE_TYPES.some((type) => type === file.type)) return "errors.invalidImageType";
        if (file.size > MAX_IMAGE_BYTES) return "errors.imageTooLarge";
        return null;
    }
}
