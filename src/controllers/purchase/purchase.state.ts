import type { RegionModel } from "../../models/region.model";
import { Geometry } from "../../utils/geometry";

const PREVIEW_MAX = { w: 340, h: 220 };
const NUM_LOCALE = "hu-HU";

export enum CheckoutResult {
    Succes = "success",
    Cancel = "cancel",
}

interface PurchaseFields {
    reservation: RegionModel | null;
    open: boolean;
    paying: boolean;
    file: File | null;
    previewUrl: string | null;
    problemMessage: string | null;
    acceptedTerms: boolean;
    checkoutResult: CheckoutResult | null;
}

export class PurchaseState implements PurchaseFields {
    readonly reservation: RegionModel | null;
    readonly open: boolean;
    readonly paying: boolean;
    readonly file: File | null;
    readonly previewUrl: string | null;
    readonly problemMessage: string | null;
    readonly acceptedTerms: boolean;
    readonly checkoutResult: CheckoutResult | null;

    constructor(fields: PurchaseFields) {
        this.reservation = fields.reservation;
        this.open = fields.open;
        this.paying = fields.paying;
        this.file = fields.file;
        this.previewUrl = fields.previewUrl;
        this.problemMessage = fields.problemMessage;
        this.acceptedTerms = fields.acceptedTerms;
        this.checkoutResult = fields.checkoutResult;
    }

    static initial(checkoutResult: CheckoutResult | null = null): PurchaseState {
        return new PurchaseState({
            reservation: null,
            open: false,
            paying: false,
            file: null,
            previewUrl: null,
            problemMessage: null,
            acceptedTerms: false,
            checkoutResult,
        });
    }

    copyWith(changes: Partial<PurchaseFields>): PurchaseState {
        const entries = Object.entries(changes).filter(([, value]) => value !== undefined);
        if (entries.every(([key, value]) => Object.is(this[key as keyof PurchaseFields], value))) return this;
        return new PurchaseState({ ...this, ...Object.fromEntries(entries) });
    }

    get hasReservation(): boolean {
        return this.reservation !== null;
    }

    get hasFile(): boolean {
        return this.file !== null;
    }

    get fileName(): string {
        return this.file?.name ?? "";
    }

    get fileSizeKb(): number {
        return this.file ? Math.max(1, Math.round(this.file.size / 1024)) : 0;
    }

    get width(): number {
        return this.reservation?.w ?? 0;
    }

    get height(): number {
        return this.reservation?.h ?? 0;
    }

    get area(): number {
        return this.reservation ? Geometry.area(this.reservation) : 0;
    }

    get total(): number {
        return this.reservation ? Geometry.priceOf(this.reservation) : 0;
    }

    get areaText(): string {
        return this.area.toLocaleString(NUM_LOCALE);
    }

    get totalText(): string {
        return this.total.toLocaleString(NUM_LOCALE);
    }

    get expiresAtText(): string | null {
        const expiresAt = this.reservation?.expiresAt;
        if (!expiresAt) return null;
        return expiresAt.toLocaleTimeString(NUM_LOCALE, { hour: "2-digit", minute: "2-digit" });
    }

    get previewWidth(): number {
        return this.scaled(this.width);
    }

    get previewHeight(): number {
        return this.scaled(this.height);
    }

    get canSubmit(): boolean {
        return this.open && this.hasReservation && this.hasFile && !this.problemMessage &&
            this.acceptedTerms && !this.paying;
    }

    private scaled(side: number): number {
        if (this.width <= 0 || this.height <= 0) return 0;
        const scale = Math.min(PREVIEW_MAX.w / this.width, PREVIEW_MAX.h / this.height);
        return Math.max(1, Math.round(side * scale));
    }
}
