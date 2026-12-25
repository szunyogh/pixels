import { CheckoutResult, PurchaseState } from "./purchase.state";
import { RegionStatus, type RegionModel } from "../../models/region.model";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "../../utils/constants";
import { boardController } from "../board/board.controller";
import { BaseController } from "../base";
import { StateNotifierProvider } from "ctrl-state";

export const purchaseController = new StateNotifierProvider(() => new PurchaseController());

class PurchaseController extends BaseController<PurchaseState> {
    private _resolve: ((value: boolean) => void) | null = null;

    constructor() {
        super(PurchaseState.initial(PurchaseController.consumeCheckoutResult()));
    }

    init(): void {
        window.addEventListener("pageshow", this.onPageShow);
    }

    dispose(): void {
        window.removeEventListener("pageshow", this.onPageShow);
        this.settle(false);
        const { previewUrl } = this.state;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }

    private static consumeCheckoutResult(): CheckoutResult | null {
        try {
            const result = new URLSearchParams(window.location.search).get("checkout");
            if (!result) return null;
            window.history.replaceState({}, "", window.location.pathname);
            return result === "success" ? CheckoutResult.Succes : CheckoutResult.Cancel;
        } catch (e) {
            console.error("[PurchaseController] Failed to read checkout result", e);
            return null;
        }
    }

    setReservation(reservation: RegionModel | null) {
        try {
            const expiredWhileIdle = reservation === null && !this.state.paying;
            const newStateValues = { reservation, open: this.state.open && !expiredWhileIdle };
            this.changeState((state) => state.copyWith(newStateValues));
            if (expiredWhileIdle) this.settle(false);
        } catch (e) {
            console.error("[PurchaseController] Failed to set reservation", e);
        }
    }

    openDrawer(reservation: RegionModel): Promise<boolean> {
        try {
            this.settle(false);
            const newStateValues = {
                reservation,
                open: true,
                ...this.replaceFile(null),
                problemMessage: null,
                acceptedTerms: false,
            };
            this.changeState((state) => state.copyWith(newStateValues));
        } catch (e) {
            console.error("[PurchaseController] Failed to open drawer", e);
            return Promise.resolve(false);
        }

        return new Promise<boolean>((resolve) => {
            this._resolve = resolve;
        });
    }

    close(value: boolean) {
        try {
            if (this.state.paying) return;

            this.settle(value);
            this.changeState((state) => state.copyWith({ open: false }));
        } catch (e) {
            console.error("[PurchaseController] Failed to close drawer", e);
        }
    }

    selectFile(file: File) {
        try {
            if (this.state.paying) return;

            const problemMessage = this.validateImageFile(file);
            const problemValues = {
                ...this.replaceFile(problemMessage ? null : file),
                problemMessage,
            };
            this.changeState((state) => state.copyWith(problemValues));
        } catch (e) {
            console.error("[PurchaseController] Failed to select file", e);
            this.indicator.error("A fájl feldolgozása nem sikerült.");
        }
    }

    setAcceptedTerms(acceptedTerms: boolean) {
        this.changeState((state) => state.copyWith({ acceptedTerms }));
    }

    dismissNotice() {
        this.changeState((state) => state.copyWith({ checkoutResult: null }));
    }

    async confirm() {
        try {
            const { reservation, file, canSubmit } = this.state;
            if (!canSubmit || !reservation || !file) return;

            this.changeState((state) => state.copyWith({ paying: true }));

            const region = reservation.copyWith({ status: RegionStatus.Sold, imageUrl: URL.createObjectURL(file), expiresAt: null });

            this.ref.read(boardController).changeState((s) => s.copyWith({
                regions: [...s.regions, region],
                sel: null,
                anchor: null,
                myReservation: null,
            }));
            //await uploadImage(reservation.id, file);
            //const { url } = await startCheckout(reservation.id);
            //window.location.assign(url);
            this.changeState((state) => state.copyWith({ paying: false }));

            this.close(true);
        } catch (e) {
            console.error("[PurchaseController] Failed to confirm purchase", e);
            this.changeState((state) => state.copyWith({ paying: false }));
            this.indicator.error(this.toErrorMessage(e));
        }
    }

    private settle(value: boolean) {
        this._resolve?.(value);
        this._resolve = null;
    }

    private replaceFile(file: File | null): { file: File | null; previewUrl: string | null } {
        const { previewUrl } = this.state;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        return { file, previewUrl: file ? URL.createObjectURL(file) : null };
    }

    private validateImageFile(file: Pick<File, "type" | "size">): string | null {
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            return "errors.invalidImageType";
        }
        if (file.size > MAX_IMAGE_BYTES) {
            return "errors.imageTooLarge";
        }
        return null;
    }

    private toErrorMessage(error: unknown): string {
        if (error instanceof TypeError) return "errors.serverUnreachable";
        return "errors.unknown";
    }

    private onPageShow = (e: PageTransitionEvent) => {
        try {
            if (e.persisted) this.changeState((state) => state.copyWith({ paying: false }));
        } catch (err) {
            console.error("[PurchaseController] Failed to handle pageshow", err);
        }
    };
}