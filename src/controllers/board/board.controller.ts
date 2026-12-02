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

    private static initialState(): BoardState {
        const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
        const saved = locator.get(StorageService).loadView();

        return BoardState.create({
            coarse,
            panning: coarse,
            requestedZoom: Geometry.clamp(saved?.zoom ?? 1, Viewport.MIN_ZOOM_FLOOR, Viewport.MAX_ZOOM),
        });
    }

    setRegions(regions: RegionModel[]) {
        this.setState(this.state.copyWith({ regions }));
    }

    setDisabled(disabled: boolean) {
        this.setState(this.state.copyWith({ disabled }));
    }

    togglePanning() {
        this.setState(this.state.copyWith({ panning: !this.state.panning }));
    }

    attach(el: HTMLDivElement): () => void {
        this.scroller = el;

        const saved = this.storage.loadView();
        if (saved) {
            el.scrollLeft = saved.x * this.state.zoom;
            el.scrollTop = saved.y * this.state.zoom;
        }
        this.readView(el);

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
        const newStateValues = {
            requestedZoom: Math.max(this.state.requestedZoom, Viewport.minZoomFor(el.clientWidth)),
            viewWidth: el.clientWidth,
            viewHeight: el.clientHeight,
            scrollX: el.scrollLeft,
            scrollY: el.scrollTop,
        };
        this.setState(this.state.copyWith(newStateValues));
    }

    syncView() {
        if (!this.scroller) return;
        this.readView(this.scroller);
        this.persistView();
    }

    zoomTo(next: number, focal?: { x: number; y: number }) {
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
        this.setState(this.state.copyWith({ requestedZoom: to }));
    }

    applyPendingScroll() {
        const el = this.scroller;
        const pending = this.pendingScroll;
        if (!el || !pending) return;

        this.pendingScroll = null;
        el.scrollLeft = pending.x;
        el.scrollTop = pending.y;
        this.syncView();
    }

    private persistView() {
        const { zoom, sx, sy } = this.state;
        this.storage.saveView(new SavedViewModel(zoom, sx, Math.max(0, sy)));
    }

    beginSelection(clientX: number, clientY: number) {
        if (this.state.disabled) return;
        const cell = this.pointToCell(clientX, clientY);
        if (cell) this.setState(this.state.copyWith({ anchor: cell, sel: Geometry.snapRectFrom(cell, cell) }));
    }

    updateSelection(clientX: number, clientY: number) {
        const { anchor } = this.state;
        if (!anchor) return;
        const cell = this.pointToCell(clientX, clientY);
        if (cell) this.setState(this.state.copyWith({ sel: Geometry.snapRectFrom(anchor, cell) }));
    }

    endSelection() {
        const { anchor, sel } = this.state;
        if (!anchor) return;
        this.setState(this.state.copyWith({ anchor: null }));
        if (sel) void this.reserve(sel);
    }

    private async reserve(rect: RectModel) {
        this.setState(this.state.copyWith({ reserving: true }));
        try {
            const region = RegionModel.reserveLocally(rect, RESERVATION_TTL_MS);
            this.setState(this.state.copyWith({ myReservation: region }));
        } catch (e) {
            console.error(e);
        } finally {
            this.setState(this.state.copyWith({ reserving: false }));
        }
    }

    async openDrawer() {
        const { myReservation, canBuy } = this.state;
        if (!canBuy || !myReservation) return;
        this.setState(this.state.copyWith({ disabled: true }));
        await locator.get(PurchaseController).openDrawer(myReservation);
        this.setState(this.state.copyWith({ disabled: false }));
    }

    clearSelection() {
        this.setState(this.state.copyWith({ anchor: null, sel: null }));
    }

    private pointToCell(clientX: number, clientY: number): PointModel | null {
        const el = this.scroller;
        if (!el) return null;

        const rect = el.getBoundingClientRect();
        const { sx, sy, zoom } = this.state;
        const toCell = (world: number) => Geometry.clamp(Math.floor(world / Viewport.CELL), 0, GRID - 1);

        return new PointModel(
            toCell(sx + (clientX - rect.left) / zoom),
            toCell(sy + (clientY - rect.top) / zoom),
        );
    }
}