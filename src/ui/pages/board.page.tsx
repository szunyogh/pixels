import { ConsumerComponent, ConsumerStatefulComponent, StatelessComponent, type ComponentRef } from "ctrl-state";
import type { PointerEvent as ReactPointerEvent } from "react";
import { boardController } from "../../controllers/board/board.controller";
import { settingController } from "../../controllers/setting/setting.controller";
import { cssVars } from "../theme/css_vars";
import { DrawBoard } from "../widgets/board/draw_board.widget";
import RegionImages from "../widgets/board/region_images.widget";
import SelectionBox from "../widgets/board/selection_box.widget";
import ZoomControls from "../widgets/board/zoom_controls.widget";
import Footer from "../widgets/footer.widget";
import Header from "../widgets/header.widget";
import Minimap from "../widgets/minimap.widget";
import PurchaseDrawer from "../widgets/purchase/purchase_drawer.widget";
import "../theme/board.page.css";

export default class BoardPage extends StatelessComponent {
    override build() {
        return (
            <div className="board-page">
                <Header />
                <div className="board-page__main">
                    <div className="board-viewport">
                        <BoardSurface />
                        <Minimap />
                        <ZoomControls />
                        <PurchaseDrawer />
                    </div>
                </div>
                <Footer />
            </div>
        );
    }
}

class BoardSurface extends ConsumerStatefulComponent {
    private detach: (() => void) | null = null;

    private readonly bindScroller = (element: HTMLDivElement | null) => {
        this.releaseScroller();
        if (!element) return;
        const board = this.ref.read(boardController);
        this.detach = board.attach(element);
        board.applyPendingScroll();
    };

    private releaseScroller(): void {
        this.detach?.();
        this.detach = null;
    }

    override dispose(): void {
        this.releaseScroller();
    }

    override consume(ref: ComponentRef) {
        const contentSize = ref.watch(boardController.select((s) => s.contentSize));
        const width = ref.watch(boardController.select((s) => s.viewWidth));
        const height = ref.watch(boardController.select((s) => s.viewHeight));

        ref.watch(boardController.select((s) => s.zoom));

        return (
            <div ref={this.bindScroller} className="board-scroller">
                <div
                    style={{ width: contentSize, height: contentSize }}
                    ref={(content) => {
                        if (content) ref.read(boardController).applyPendingScroll();
                    }}
                >
                    <div className="board-sticky" style={{ width, height }}>
                        <BoardCanvas />
                        <BoardLayer />
                    </div>
                </div>
            </div>
        );
    }
}

type CanvasPointerEvent = ReactPointerEvent<HTMLCanvasElement>;

class BoardCanvas extends ConsumerStatefulComponent {
    private activePointerId: number | null = null;

    private get board() {
        return this.ref.read(boardController);
    }

    private readonly onPointerDown = (event: CanvasPointerEvent) => {
        if (this.activePointerId !== null) return;
        const { disabled, panning } = this.board.state;
        if (disabled || (event.pointerType === "touch" && panning)) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        this.activePointerId = event.pointerId;
        this.board.beginSelection(event.clientX, event.clientY);
    };

    private readonly onPointerMove = (event: CanvasPointerEvent) => {
        if (event.pointerId === this.activePointerId) {
            this.board.updateSelection(event.clientX, event.clientY);
        }
    };

    private readonly onPointerUp = (event: CanvasPointerEvent) => {
        if (event.pointerId !== this.activePointerId) return;
        this.activePointerId = null;
        this.board.endSelection();
    };

    private readonly onPointerCancel = (event: CanvasPointerEvent) => {
        if (event.pointerId !== this.activePointerId) return;
        this.activePointerId = null;
        this.board.clearSelection();
    };

    override consume(ref: ComponentRef) {
        const canvasClass = ref.watch(boardController.select((s) => s.canvasClass));
        const width = ref.watch(boardController.select((s) => s.viewWidth));
        const height = ref.watch(boardController.select((s) => s.viewHeight));
        const sx = ref.watch(boardController.select((s) => s.sx));
        const sy = ref.watch(boardController.select((s) => s.sy));
        const zoom = ref.watch(boardController.select((s) => s.zoom));
        const viewW = ref.watch(boardController.select((s) => s.viewW));
        const viewH = ref.watch(boardController.select((s) => s.viewH));
        const regions = ref.watch(boardController.select((s) => s.regions));
        ref.watch(settingController.select((s) => s.theme));

        return (
            <canvas
                onPointerDown={this.onPointerDown}
                onPointerMove={this.onPointerMove}
                onPointerUp={this.onPointerUp}
                onPointerCancel={this.onPointerCancel}
                onLostPointerCapture={this.onPointerCancel}
                className={canvasClass}
                style={{ width, height }}
                ref={(canvas) => {
                    if (canvas) drawCanvas(canvas, { width, height, sx, sy, zoom, viewW, viewH, regions });
                }}
            />
        );
    }
}

function drawCanvas(canvas: HTMLCanvasElement, options: Parameters<typeof DrawBoard>[1]) {
    const { width, height } = options;
    if (width <= 0 || height <= 0) return;
    const dpr = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    DrawBoard(ctx, options);
}

class BoardLayer extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const regions = ref.watch(boardController.select((s) => s.regions));
        const sx = ref.watch(boardController.select((s) => s.sx));
        const sy = ref.watch(boardController.select((s) => s.sy));
        const zoom = ref.watch(boardController.select((s) => s.zoom));
        const width = ref.watch(boardController.select((s) => s.viewW));
        const height = ref.watch(boardController.select((s) => s.viewH));

        return (
            <div className="board-layer" style={{ width, height, ...cssVars({ "--zoom": zoom }) }}>
                <RegionImages regions={regions} sx={sx} sy={sy} vw={width} vh={height} />
                <SelectionOverlay sx={sx} sy={sy} zoom={zoom} />
            </div>
        );
    }
}

class SelectionOverlay extends ConsumerComponent<{ sx: number; sy: number; zoom: number }> {
    override consume(ref: ComponentRef) {
        const sel = ref.watch(boardController.select((s) => s.sel));
        const ok = ref.watch(boardController.select((s) => s.selValid));
        if (!sel) return null;
        return <SelectionBox sel={sel} ok={ok} {...this.props} />;
    }
}
