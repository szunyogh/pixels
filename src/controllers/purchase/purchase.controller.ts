import { Controller, locator } from "ctrl-state";
import { CheckoutResult, PurchaseState } from "./purchase.state";
import { RegionStatus, type RegionModel } from "../../models/region.model";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB } from "../../utils/constants";
import { BoardController } from "../board/board.controller";

export class PurchaseController extends Controller<PurchaseState> {
    private _resolve: ((value: boolean) => void) | null = null;

    constructor() {
        super(PurchaseState.initial(PurchaseController.consumeCheckoutResult()));
        window.addEventListener("pageshow", this.onPageShow);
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
        } catch (e) {
            console.error("[PurchaseController] Failed to set reservation", e);
        }
    }

    openDrawer(reservation: RegionModel): Promise<boolean> {
        try {
            this._resolve?.(false);
            const newStateValues = {
                reservation,
                open: true,
                ...this.replaceFile(null),
                problemMessage: null,
                errorMessage: null,
                acceptedTerms: false,
            };
            this.changeState((state) => state.copyWith(newStateValues));
        } catch (e) {
            console.error("[PurchaseController] Failed to open drawer", e);
            // TODO: dialógus: a vásárlási felület nem nyitható meg
            return Promise.resolve(false);
        }

        return new Promise<boolean>((resolve) => {
            this._resolve = resolve;
        });
    }

    close(value: boolean) {
        try {
            if (this.state.paying) return;

            this._resolve?.(value);
            this._resolve = null;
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
            // TODO: dialógus: a fájl feldolgozása nem sikerült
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

            this.changeState((state) => state.copyWith({ paying: true, errorMessage: null }));

            const region = reservation.copyWith({ status: RegionStatus.Sold, imageUrl: URL.createObjectURL(file), expiresAt: null });

            locator.get(BoardController).changeState((s) => s.copyWith({
                regions: [...s.regions, region],
                sel: null,
                anchor: null,
                myReservation: null,
            }));
            //await uploadImage(reservation.id, file);
            //const { url } = await startCheckout(reservation.id);
            //window.location.assign(url);
            this.changeState((state) => state.copyWith({ paying: false }));

            this.close(false);
        } catch (e) {
            console.error("[PurchaseController] Failed to confirm purchase", e);
            this.changeState((state) => state.copyWith({ errorMessage: this.toErrorMessage(e), paying: false }));
        }
    }

    private replaceFile(file: File | null): { file: File | null; previewUrl: string | null } {
        const { previewUrl } = this.state;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        return { file, previewUrl: file ? URL.createObjectURL(file) : null };
    }

    private validateImageFile(file: Pick<File, "type" | "size">): string | null {
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            return "Csak PNG, JPG, GIF vagy WebP tölthető fel.";
        }
        if (file.size > MAX_IMAGE_BYTES) {
            return `A fájl legfeljebb ${MAX_IMAGE_MB} MB lehet.`;
        }
        return null;
    }

    private toErrorMessage(error: unknown): string {
        if (error instanceof TypeError) return "A szerver nem érhető el.";
        return "Ismeretlen hiba.";
    }

    private onPageShow = (e: PageTransitionEvent) => {
        try {
            if (e.persisted) this.changeState((state) => state.copyWith({ paying: false }));
        } catch (err) {
            console.error("[PurchaseController] Failed to handle pageshow", err);
        }
    };
}