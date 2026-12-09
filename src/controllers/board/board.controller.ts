import { Controller, locator } from "ctrl-state";
import { GRID, RESERVATION_TTL_MS } from "../../utils/constants";
import { Geometry } from "../../utils/geometry";
import { Viewport } from "../../utils/viewport";
import { PointModel } from "../../models/point.model";
import { RegionModel } from "../../models/region.model";
import { SavedViewModel } from "../../models/saved_view.model";
import { StorageService } from "../../services/storage.service";
import { BoardState } from "./board.state";
import { PurchaseController } from "../purchase/purchase.controller";
import type { RectModel } from "../../models/rect.model";

const WHEEL_ZOOM_SPEED = 0.005;


export class BoardController extends Controller<BoardState> {
    protected keepAlive = true;

    private storage = locator.get(StorageService);

    private scroller: HTMLDivElement | null = null;

    private pendingScroll: { x: number; y: number } | null = null;

    constructor() {
        super(BoardController.initialState());
    }

    private static loadSavedView() {
        try {
            return locator.get(StorageService).loadView();
        } catch (e) {
            console.error("[BoardController] Failed to load saved view", e);
            return null;
        }
    }

    private static initialState(): BoardState {
        const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
        const saved = BoardController.loadSavedView();

        return BoardState.create({
            coarse,
            panning: coarse,
            requestedZoom: Geometry.clamp(saved?.zoom ?? 1, Viewport.MIN_ZOOM_FLOOR, Viewport.MAX_ZOOM),
        });
    }

    setRegions(regions: RegionModel[]) {
        this.changeState((state) => state.copyWith({ regions }));
    }

    setDisabled(disabled: boolean) {
        this.changeState((state) => state.copyWith({ disabled }));
    }

    togglePanning() {
        this.changeState((state) => state.copyWith({ panning: !state.panning }));
    }

    attach(el: HTMLDivElement): () => void {
        this.scroller = el;

        try {
            const saved = this.storage.loadView();
            if (saved) {
                el.scrollLeft = saved.x * this.state.zoom;
                el.scrollTop = saved.y * this.state.zoom;
            }
            this.readView(el);
        } catch (e) {
            console.error("[BoardController] Failed to restore saved view", e);
        }

        const observer = new ResizeObserver(() => this.syncView());
        observer.observe(el);
        el.addEventListener("wheel", this.onWheel, { passive: false });

        return () => {
            observer.disconnect();
            el.removeEventListener("wheel", this.onWheel);
            this.pendingScroll = null;
            this.scroller = null;
        };
    }

    private onWheel = (e: WheelEvent) => {
        const el = this.scroller;
        if (!el || (!e.ctrlKey && !e.metaKey)) return;

        e.preventDefault();
        const rect = el.getBoundingClientRect();
        this.zoomTo(this.state.requestedZoom * Math.exp(-e.deltaY * WHEEL_ZOOM_SPEED), {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    private readView(el: HTMLDivElement) {
        try {
            const newStateValues = {
                requestedZoom: Math.max(this.state.requestedZoom, Viewport.minZoomFor(el.clientWidth)),
                viewWidth: el.clientWidth,
                viewHeight: el.clientHeight,
                scrollX: el.scrollLeft,
                scrollY: el.scrollTop,
            };
            this.changeState((state) => state.copyWith(newStateValues));
        } catch (e) {
            console.error("[BoardController] Failed to read view", e);
        }
    }

    syncView() {
        if (!this.scroller) return;
        this.readView(this.scroller);
        this.persistView();
    }

    zoomTo(next: number, focal?: { x: number; y: number }) {
        try {
            const el = this.scroller;
            if (!el) return;

            const { clientWidth: w, clientHeight: h } = el;
            const min = Viewport.minZoomFor(w);
            const clampZoom = (z: number) => Geometry.clamp(z, min, Viewport.MAX_ZOOM);

            const from = clampZoom(this.state.requestedZoom);
            const to = clampZoom(next);
            if (Math.abs(to - from) < Viewport.ZOOM_EPSILON) return;

            this.pendingScroll = Viewport.scrollAfterZoom({
                scroll: this.pendingScroll ?? { x: el.scrollLeft, y: el.scrollTop },
                focal: focal ?? { x: w / 2, y: h / 2 },
                size: { w, h },
                from,
                to,
            });
            this.changeState((state) => state.copyWith({ requestedZoom: to }));
        } catch (e) {
            console.error("[BoardController] Failed to zoom", e);
        }
    }

    applyPendingScroll() {
        try {
            const el = this.scroller;
            const pending = this.pendingScroll;
            if (!el || !pending) return;

            this.pendingScroll = null;
            el.scrollLeft = pending.x;
            el.scrollTop = pending.y;
            this.syncView();
        } catch (e) {
            console.error("[BoardController] Failed to apply pending scroll", e);
        }
    }

    private persistView() {
        try {
            const { zoom, sx, sy } = this.state;
            this.storage.saveView(new SavedViewModel(zoom, sx, Math.max(0, sy)));
        } catch (e) {
            // Pl. betelt a localStorage vagy privát mód: a nézet mentése nem kritikus
            console.error("[BoardController] Failed to persist view", e);
        }
    }

    beginSelection(clientX: number, clientY: number) {
        try {
            if (this.state.disabled) return;

            const cell = this.pointToCell(clientX, clientY);
            if (cell) this.changeState((state) => state.copyWith({ anchor: cell, sel: Geometry.snapRectFrom(cell, cell) }));
        } catch (e) {
            console.error("[BoardController] Failed to begin selection", e);
        }
    }

    updateSelection(clientX: number, clientY: number) {
        try {
            const { anchor } = this.state;
            if (!anchor) return;

            const cell = this.pointToCell(clientX, clientY);
            if (cell) this.changeState((state) => state.copyWith({ sel: Geometry.snapRectFrom(anchor, cell) }));
        } catch (e) {
            console.error("[BoardController] Failed to update selection", e);
        }
    }

    endSelection() {
        try {
            const { anchor, sel } = this.state;
            if (!anchor) return;

            this.changeState((state) => state.copyWith({ anchor: null }));
            if (sel) void this.reserve(sel);
        } catch (e) {
            console.error("[BoardController] Failed to end selection", e);
        }
    }

    private async reserve(rect: RectModel) {
        try {
            this.changeState((state) => state.copyWith({ reserving: true }));

            const region = RegionModel.reserveLocally(rect, RESERVATION_TTL_MS);
            this.changeState((state) => state.copyWith({ myReservation: region }));
        } catch (e) {
            console.error("[BoardController] Failed to reserve region", e);
            // TODO: dialógus: a foglalás nem sikerült (a szerveres foglalásnál ez már valós eset lesz)
        } finally {
            this.changeState((state) => state.copyWith({ reserving: false }));
        }
    }

    async openDrawer() {
        try {
            const { myReservation, canBuy } = this.state;
            if (!canBuy || !myReservation) return;

            this.changeState((state) => state.copyWith({ disabled: true }));
            await locator.get(PurchaseController).openDrawer(myReservation);
        } catch (e) {
            console.error("[BoardController] Failed to open purchase drawer", e);
            // TODO: dialógus: a vásárlási felület nem nyitható meg
        } finally {
            // Hiba esetén sem maradhat letiltva a tábla
            this.changeState((state) => state.copyWith({ disabled: false }));
        }
    }

    clearSelection() {
        this.changeState((state) => state.copyWith({ anchor: null, sel: null }));
    }

    private pointToCell(clientX: number, clientY: number): PointModel | null {
        try {
            const el = this.scroller;
            if (!el) return null;

            const rect = el.getBoundingClientRect();
            const { sx, sy, zoom } = this.state;
            const toCell = (world: number) => Geometry.clamp(Math.floor(world / Viewport.CELL), 0, GRID - 1);

            return new PointModel(
                toCell(sx + (clientX - rect.left) / zoom),
                toCell(sy + (clientY - rect.top) / zoom),
            );
        } catch (e) {
            console.error("[BoardController] Failed to convert point to cell", e);
            return null;
        }
    }
}