import { StateNotifierProvider } from "ctrl-state";
import { PointModel } from "../../models/point.model";
import { RegionModel, RegionStatus } from "../../models/region.model";
import { SavedViewModel } from "../../models/saved_view.model";
import { storageService } from "../../services/storage.service";
import { GRID, RESERVATION_TTL_MS } from "../../utils/constants";
import { Geometry } from "../../utils/geometry";
import { Viewport } from "../../utils/viewport";
import { BaseController } from "../base";
import { purchaseController } from "../purchase/purchase.controller";
import { BoardState } from "./board.state";

const WHEEL_ZOOM_SPEED = 0.005;
const SAVE_DELAY_MS = 150;
type Position = { x: number; y: number };

export const boardController = new StateNotifierProvider(() => new BoardController(), { autoDispose: true });

class BoardController extends BaseController<BoardState> {
    private scroller: HTMLDivElement | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private pendingScroll: Position | null = null;
    private savedPosition: Position | null = null;
    private saveTimer: ReturnType<typeof setTimeout> | null = null;
    private expiryTimer: ReturnType<typeof setTimeout> | null = null;
    private cancelDrawer: (() => void) | null = null;
    private readonly localUrls = new Set<string>();
    private disposed = false;

    constructor() {
        const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
        super(BoardState.create({ coarse, panning: coarse }));
    }

    override init(): void {
        try {
            const saved = this.ref.read(storageService).loadView();
            if (!saved) return;
            const requestedZoom = Geometry.clamp(saved.zoom, Viewport.MIN_ZOOM_FLOOR, Viewport.MAX_ZOOM);
            this.savedPosition = { x: saved.x, y: saved.y };
            this.state = this.state.copyWith({ requestedZoom });
        } catch (error) {
            console.error("[BoardController] Failed to load saved view", error);
        }
    }

    override dispose(): void {
        if (this.disposed) return;
        this.disposed = true;
        this.detachScroller();
        this.stopExpiry();
        this.cancelDrawer?.();
        this.cancelDrawer = null;
        for (const url of this.localUrls) URL.revokeObjectURL(url);
        this.localUrls.clear();
    }

    setRegions(regions: RegionModel[]): void {
        const next = this.state.copyWith({ regions });
        if (next.myReservation && !next.selValid) {
            this.stopExpiry();
            this.state = next.copyWith({ myReservation: null });
            this.cancelDrawer?.();
        } else {
            this.state = next;
        }
        this.releaseUnusedUrls(regions);
    }

    private releaseUnusedUrls(regions: RegionModel[]): void {
        if (!this.localUrls.size) return;
        const retained = new Set(regions.map((region) => region.imageUrl));
        for (const url of this.localUrls) {
            if (retained.has(url)) continue;
            URL.revokeObjectURL(url);
            this.localUrls.delete(url);
        }
    }

    setDisabled(disabled: boolean): void {
        if (this.state.disabled !== disabled) this.state = this.state.copyWith({ disabled });
    }

    togglePanning(): void {
        this.state = this.state.copyWith({ panning: !this.state.panning });
    }

    // The UI owns the element. Release its listeners even if other widgets still watch the board.
    attach(el: HTMLDivElement): () => void {
        this.detachScroller();
        this.scroller = el;
        this.readView(el);
        if (this.savedPosition) {
            const { x, y } = this.savedPosition;
            this.pendingScroll = { x: x * this.state.zoom, y: y * this.state.zoom };
            this.savedPosition = null;
        }
        this.resizeObserver = new ResizeObserver(this.syncView);
        this.resizeObserver.observe(el);
        el.addEventListener("scroll", this.syncView, { passive: true });
        el.addEventListener("wheel", this.onWheel, { passive: false });
        window.addEventListener("pagehide", this.flushView);

        return () => {
            if (this.scroller === el) this.detachScroller();
        };
    }

    private detachScroller(): void {
        const el = this.scroller;
        if (!el) return;
        this.flushView();
        this.savedPosition = { x: this.state.sx, y: Math.max(0, this.state.sy) };
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        el.removeEventListener("scroll", this.syncView);
        el.removeEventListener("wheel", this.onWheel);
        window.removeEventListener("pagehide", this.flushView);
        this.scroller = null;
        this.pendingScroll = null;
    }

    private readonly onWheel = (event: WheelEvent) => {
        if (!this.scroller || (!event.ctrlKey && !event.metaKey)) return;
        event.preventDefault();
        const rect = this.scroller.getBoundingClientRect();
        const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED);
        this.zoomTo(this.state.requestedZoom * factor, {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        });
    };

    private readView(el: HTMLDivElement): void {
        const { clientWidth: viewWidth, clientHeight: viewHeight, scrollLeft: scrollX, scrollTop: scrollY } = el;
        const requestedZoom = Math.max(this.state.requestedZoom, Viewport.minZoomFor(viewWidth));
        const state = this.state;
        if (viewWidth === state.viewWidth && viewHeight === state.viewHeight &&
            scrollX === state.scrollX && scrollY === state.scrollY && requestedZoom === state.requestedZoom) return;
        this.state = state.copyWith({ requestedZoom, viewWidth, viewHeight, scrollX, scrollY });
    }

    readonly syncView = () => {
        if (!this.scroller) return;
        this.readView(this.scroller);
        if (this.saveTimer !== null) clearTimeout(this.saveTimer);
        this.saveTimer = setTimeout(this.flushView, SAVE_DELAY_MS);
    };

    private readonly flushView = () => {
        if (this.saveTimer === null) return;
        clearTimeout(this.saveTimer);
        this.saveTimer = null;
        try {
            const { zoom, sx, sy } = this.state;
            this.ref.read(storageService).saveView(new SavedViewModel(zoom, sx, Math.max(0, sy)));
        } catch (error) {
            console.error("[BoardController] Failed to persist view", error);
        }
    };

    zoomTo(next: number, focal?: Position): void {
        const el = this.scroller;
        if (!el || !Number.isFinite(next)) return;
        const { clientWidth: w, clientHeight: h } = el;
        const min = Viewport.minZoomFor(w);
        const from = Geometry.clamp(this.state.requestedZoom, min, Viewport.MAX_ZOOM);
        const to = Geometry.clamp(next, min, Viewport.MAX_ZOOM);
        if (Math.abs(to - from) < Viewport.ZOOM_EPSILON) return;

        this.pendingScroll = Viewport.scrollAfterZoom({
            scroll: this.pendingScroll ?? { x: el.scrollLeft, y: el.scrollTop },
            focal: focal ?? { x: w / 2, y: h / 2 },
            size: { w, h },
            from,
            to,
        });
        this.state = this.state.copyWith({ requestedZoom: to });
    }

    applyPendingScroll(): void {
        const el = this.scroller;
        const pending = this.pendingScroll;
        if (!el || !pending) return;
        this.pendingScroll = null;
        el.scrollLeft = pending.x;
        el.scrollTop = pending.y;
        this.syncView();
    }

    beginSelection(clientX: number, clientY: number): void {
        if (this.state.disabled) return;
        const anchor = this.pointToCell(clientX, clientY);
        if (!anchor) return;
        this.stopExpiry();
        this.state = this.state.copyWith({
            anchor,
            sel: Geometry.snapRectFrom(anchor, anchor),
            myReservation: null,
        });
    }

    updateSelection(clientX: number, clientY: number): void {
        const { anchor, sel } = this.state;
        if (!anchor || this.state.disabled) return;
        const cell = this.pointToCell(clientX, clientY);
        if (!cell) return;
        const next = Geometry.snapRectFrom(anchor, cell);
        if (sel && sel.x === next.x && sel.y === next.y && sel.w === next.w && sel.h === next.h) return;
        this.state = this.state.copyWith({ sel: next });
    }

    endSelection(): void {
        const { anchor, sel, selValid, disabled } = this.state;
        if (!anchor) return;
        if (!sel || !selValid || disabled) {
            this.state = this.state.copyWith({ anchor: null, myReservation: null });
            return;
        }
        try {
            const region = RegionModel.reserveLocally(sel, RESERVATION_TTL_MS);
            if (region.expiresAt) {
                this.expiryTimer = setTimeout(this.expireReservation, Math.max(0, region.expiresAt.getTime() - Date.now()));
            }
            this.state = this.state.copyWith({ anchor: null, myReservation: region });
        } catch (error) {
            this.clearSelection();
            console.error("[BoardController] Failed to reserve region", error);
        }
    }

    clearSelection(): void {
        this.stopExpiry();
        this.cancelDrawer?.();
        this.state = this.state.copyWith({ anchor: null, sel: null, myReservation: null });
    }

    private stopExpiry(): void {
        if (this.expiryTimer !== null) clearTimeout(this.expiryTimer);
        this.expiryTimer = null;
    }

    private readonly expireReservation = () => {
        this.clearSelection();
    };

    async openDrawer(): Promise<void> {
        const { myReservation, canBuy } = this.state;
        if (this.disposed || this.cancelDrawer || !myReservation || !canBuy) return;
        if (myReservation.expiresAt && Date.now() >= myReservation.expiresAt.getTime()) {
            this.expireReservation();
            return;
        }

        try {
            const purchase = this.ref.read(purchaseController);
            this.cancelDrawer = () => purchase.setReservation(null);
            this.setDisabled(true);
            await purchase.openDrawer(myReservation, this.completeLocalPurchase);
        } catch (error) {
            console.error("[BoardController] Failed to open purchase drawer", error);
        } finally {
            this.cancelDrawer = null;
            if (!this.disposed) {
                this.setDisabled(false);
                const deadline = this.state.myReservation?.expiresAt;
                if (deadline && Date.now() >= deadline.getTime()) this.clearSelection();
            }
        }
    }

    private readonly completeLocalPurchase = (reservation: RegionModel, file: File): boolean => {
        const current = this.state.myReservation;
        if (this.disposed || !current || current.id !== reservation.id) return false;
        if (!this.state.matchesReservation || !this.state.selValid ||
            (current.expiresAt && Date.now() >= current.expiresAt.getTime())) {
            this.expireReservation();
            return false;
        }
        const imageUrl = URL.createObjectURL(file);
        try {
            const region = current.copyWith({ status: RegionStatus.Sold, imageUrl, expiresAt: null });
            const regions = [...this.state.regions.filter((item) => item.id !== region.id), region];
            const next = this.state.copyWith({ regions, sel: null, anchor: null, myReservation: null });
            this.stopExpiry();
            this.localUrls.add(imageUrl);
            this.state = next;
            this.releaseUnusedUrls(regions);
            return true;
        } catch (error) {
            URL.revokeObjectURL(imageUrl);
            this.localUrls.delete(imageUrl);
            throw error;
        }
    };

    private pointToCell(clientX: number, clientY: number): PointModel | null {
        if (!this.scroller) return null;
        const { left, top } = this.scroller.getBoundingClientRect();
        const { sx, sy, zoom } = this.state;
        const toCell = (value: number) => Geometry.clamp(Math.floor(value / Viewport.CELL), 0, GRID - 1);
        return new PointModel(toCell(sx + (clientX - left) / zoom), toCell(sy + (clientY - top) / zoom));
    }
}
