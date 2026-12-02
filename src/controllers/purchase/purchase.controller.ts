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
        const result = new URLSearchParams(window.location.search).get("checkout");
        if (!result) return null;
        window.history.replaceState({}, "", window.location.pathname);
        return result === "success" ? CheckoutResult.Succes : CheckoutResult.Cancel;
    }

    setReservation(reservation: RegionModel | null) {
        const expiredWhileIdle = reservation === null && !this.state.paying;
        const newStateValues = { reservation, open: this.state.open && !expiredWhileIdle };
        this.setState(this.state.copyWith(newStateValues));
    }

    openDrawer(reservation: RegionModel): Promise<boolean> {
        this._resolve?.(false);
        const newStateValues = {
            reservation,
            open: true,
            ...this.replaceFile(null),
            problemMessage: null,
            errorMessage: null,
            acceptedTerms: false,
        };
        this.setState(this.state.copyWith(newStateValues));

        return new Promise<boolean>((resolve) => {
            this._resolve = resolve;
        });
    }

    close(value: boolean) {
        if (this.state.paying) return;

        this._resolve?.(value);
        this._resolve = null;
        this.setState(this.state.copyWith({ open: false }));
    }

    selectFile(file: File) {
        if (this.state.paying) return;
        const problemMessage = this.validateImageFile(file);
        const problemValues = {
            ...this.replaceFile(problemMessage ? null : file),
            problemMessage,
        };
        this.setState(this.state.copyWith(problemValues));
    }

    setAcceptedTerms(acceptedTerms: boolean) {
        this.setState(this.state.copyWith({ acceptedTerms }));
    }

    dismissNotice() {
        this.setState(this.state.copyWith({ checkoutResult: null }));
    }

    async confirm() {
        try {
            const { reservation, file, canSubmit } = this.state;
            if (!canSubmit || !reservation || !file) return;

            this.setState(this.state.copyWith({ paying: true, errorMessage: null }));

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
            this.setState(this.state.copyWith({ paying: false }));

            this.close(false);
        } catch (error) {
            this.setState(this.state.copyWith({ errorMessage: this.toErrorMessage(error), paying: false }));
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
        if (e.persisted) this.setState(this.state.copyWith({ paying: false }));
    };
}