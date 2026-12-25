import { createRef, useEffect, useLayoutEffect, type PointerEvent as ReactPointerEvent } from "react";
import { ConsumerComponent, ConsumerStatefulComponent, StatelessComponent, type ComponentRef } from "ctrl-state";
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

type CanvasPointerEvent = ReactPointerEvent<HTMLCanvasElement>;

class BoardSurface extends ConsumerStatefulComponent {
    private readonly scrollerRef = createRef<HTMLDivElement>();
    private readonly canvasRef = createRef<HTMLCanvasElement>();
    private activePointerId: number | null = null;

    private get board() {
        return this.ref.read(boardController);
    }

    override postFrameCallback() {
        const scroller = this.scrollerRef.current;
        if (scroller) this.board.attach(scroller);
    }

    private readonly onScroll = () => this.board.syncView();

    private readonly onPointerDown = (event: CanvasPointerEvent) => {
        if (this.activePointerId !== null) return;

        const board = this.board;
        const { disabled, panning } = board.state;
        if (disabled || (event.pointerType === "touch" && panning)) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        this.activePointerId = event.pointerId;
        board.beginSelection(event.clientX, event.clientY);
    };

    private readonly onPointerMove = (event: CanvasPointerEvent) => {
        if (event.pointerId !== this.activePointerId) return;
        this.board.updateSelection(event.clientX, event.clientY);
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
        const regions = ref.watch(boardController.select((s) => s.regions));
        const disabled = ref.watch(boardController.select((s) => s.disabled));
        const panning = ref.watch(boardController.select((s) => s.panning));
        const zoom = ref.watch(boardController.select((s) => s.zoom));
        const contentSize = ref.watch(boardController.select((s) => s.contentSize));
        const width = ref.watch(boardController.select((s) => s.viewWidth));
        const height = ref.watch(boardController.select((s) => s.viewHeight));
        const viewW = ref.watch(boardController.select((s) => s.viewW));
        const viewH = ref.watch(boardController.select((s) => s.viewH));
        const sx = ref.watch(boardController.select((s) => s.sx));
        const sy = ref.watch(boardController.select((s) => s.sy));
        const theme = ref.watch(settingController.select((s) => s.theme));

        useLayoutEffect(() => {
            this.board.applyPendingScroll();
        }, [zoom]);

        useEffect(() => {
            const canvas = this.canvasRef.current;
            if (!canvas || width <= 0 || height <= 0) return;

            const dpr = window.devicePixelRatio || 1;
            const pixelWidth = Math.round(width * dpr);
            const pixelHeight = Math.round(height * dpr);
            if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
            if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            DrawBoard(ctx, { width, height, sx, sy, zoom, viewW, viewH, regions });
        }, [width, height, sx, sy, zoom, viewW, viewH, regions, theme]);

        const canvasClass = [
            "board-canvas",
            disabled && "board-canvas--disabled",
            panning && "board-canvas--panning",
        ].filter(Boolean).join(" ");

        return (
            <div ref={this.scrollerRef} className="board-scroller" onScroll={this.onScroll}>
                <div style={{ width: contentSize, height: contentSize }}>
                    <div className="board-sticky" style={{ width, height }}>
                        <canvas
                            ref={this.canvasRef}
                            className={canvasClass}
                            style={{ width, height }}
                            onPointerDown={this.onPointerDown}
                            onPointerMove={this.onPointerMove}
                            onPointerUp={this.onPointerUp}
                            onPointerCancel={this.onPointerCancel}
                            onLostPointerCapture={this.onPointerCancel}
                        />
                        <div
                            className="board-layer"
                            style={{ width: viewW, height: viewH, ...cssVars({ "--zoom": zoom }) }}
                        >
                            <RegionImages regions={regions} sx={sx} sy={sy} vw={viewW} vh={viewH} />
                            <SelectionOverlay sx={sx} sy={sy} zoom={zoom} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

type SelectionOverlayProps = { sx: number; sy: number; zoom: number };

class SelectionOverlay extends ConsumerComponent<SelectionOverlayProps> {
    override consume(ref: ComponentRef) {
        const sel = ref.watch(boardController.select((s) => s.sel));
        const ok = ref.watch(boardController.select((s) => s.selValid));
        if (!sel) return null;

        const { sx, sy, zoom } = this.props;
        return <SelectionBox sel={sel} ok={ok} sx={sx} sy={sy} zoom={zoom} />;
    }
}
