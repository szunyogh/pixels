import { Geometry } from "../../utils/geometry";
import { Viewport } from "../../utils/viewport";
import type { PointModel } from "../../models/point.model";
import type { RectModel } from "../../models/rect.model";
import type { RegionModel } from "../../models/region.model";
import { checkSelection } from "../../utils/selection.rules";
import { SelectionCheckModel } from "../../models/selection_check.model";

export enum StatusTone {
    Idle = "idle",
    Error = "error",
    Busy = "busy",
    Ok = "ok",
}

export interface BoardFields {
    readonly regions: RegionModel[];
    readonly sel: RectModel | null;
    readonly myReservation: RegionModel | null;
    readonly reserving: boolean;
    readonly anchor: PointModel | null;
    readonly disabled: boolean;
    readonly coarse: boolean;
    readonly panning: boolean;
    readonly requestedZoom: number;
    readonly viewWidth: number;
    readonly viewHeight: number;
    readonly scrollX: number;
    readonly scrollY: number;
}

export type BoardChanges = Partial<BoardFields>;

export class BoardState implements BoardFields {
    readonly regions: RegionModel[];
    readonly sel: RectModel | null;
    readonly myReservation: RegionModel | null;
    readonly reserving: boolean;
    readonly anchor: PointModel | null;
    readonly disabled: boolean;
    readonly coarse: boolean;
    readonly panning: boolean;
    readonly requestedZoom: number;
    readonly viewWidth: number;
    readonly viewHeight: number;
    readonly scrollX: number;
    readonly scrollY: number;

    private readonly check: SelectionCheckModel;

    private constructor(fields: BoardFields, check: SelectionCheckModel) {
        this.regions = fields.regions;
        this.sel = fields.sel;
        this.myReservation = fields.myReservation;
        this.reserving = fields.reserving;
        this.anchor = fields.anchor;
        this.disabled = fields.disabled;
        this.coarse = fields.coarse;
        this.panning = fields.panning;
        this.requestedZoom = fields.requestedZoom;
        this.viewWidth = fields.viewWidth;
        this.viewHeight = fields.viewHeight;
        this.scrollX = fields.scrollX;
        this.scrollY = fields.scrollY;
        this.check = check;
    }

    static create(init: BoardChanges = {}): BoardState {
        const fields: BoardFields = {
            regions: init.regions ?? [],
            sel: init.sel ?? null,
            myReservation: init.myReservation ?? null,
            reserving: init.reserving ?? false,
            anchor: init.anchor ?? null,
            disabled: init.disabled ?? false,
            coarse: init.coarse ?? false,
            panning: init.panning ?? false,
            requestedZoom: init.requestedZoom ?? 1,
            viewWidth: init.viewWidth ?? 800,
            viewHeight: init.viewHeight ?? 600,
            scrollX: init.scrollX ?? 0,
            scrollY: init.scrollY ?? 0,
        };
        return new BoardState(fields, checkSelection(fields.sel, fields.regions));
    }

    copyWith(changes: BoardChanges): BoardState {
        const defined = Object.fromEntries(
            Object.entries(changes).filter(([, value]) => value !== undefined),
        ) as BoardChanges;

        const fields: BoardFields = { ...this, ...defined };
        const unchanged = fields.sel === this.sel && fields.regions === this.regions;

        return new BoardState(
            fields,
            unchanged ? this.check : checkSelection(fields.sel, fields.regions),
        );
    }

    get selValid(): boolean {
        return this.check.valid;
    }

    get message(): string {
        return this.check.message;
    }

    get status(): StatusTone {
        if (!this.sel) return StatusTone.Idle;
        return this.check.valid ? StatusTone.Ok : StatusTone.Error;
    }

    get canBuy(): boolean {
        return this.selValid && !this.anchor;
    }

    get minZoom(): number {
        return Viewport.minZoomFor(this.viewWidth);
    }

    get zoom(): number {
        return Geometry.clamp(this.requestedZoom, this.minZoom, Viewport.MAX_ZOOM);
    }

    get atMinZoom(): boolean {
        return this.zoom <= this.minZoom + Viewport.ZOOM_EPSILON;
    }

    get viewW(): number {
        return this.viewWidth / this.zoom;
    }

    get viewH(): number {
        return this.viewHeight / this.zoom;
    }

    get contentSize(): number {
        return Math.round(Viewport.WORLD_SIZE * this.zoom);
    }

    get sx(): number {
        const max = Math.max(0, Viewport.WORLD_SIZE - this.viewW);
        return Geometry.clamp(this.scrollX / this.zoom, 0, max);
    }

    get sy(): number {
        const max = Math.max(0, Viewport.WORLD_SIZE - this.viewH);
        return max > 0
            ? Geometry.clamp(this.scrollY / this.zoom, 0, max)
            : -(this.viewH - Viewport.WORLD_SIZE) / 2;
    }
}