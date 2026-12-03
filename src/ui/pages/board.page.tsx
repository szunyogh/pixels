import { useEffect, useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { useRead, useSelect } from "ctrl-state";
import { BoardController } from "../../controllers/board/board.controller";
import { DrawBoard } from "../widgets/board/draw_board.widget";
import RegionImages from "../widgets/board/region_images.widget";
import SelectionBox from "../widgets/board/selection_box.widget";
import Minimap from "../widgets/minimap.widget";
import ZoomControls from "../widgets/board/zoom_controls.widget";
import Footer from "../widgets/footer.widget";
import Header from "../widgets/header.widget";
import PurchaseDrawer from "../widgets/purchase/purchase_drawer.widget";
import { cssVars } from "../theme/css_vars";
import "../theme/board.page.css";
import { SettingController } from "../../controllers/setting/setting.controller";


export default function BoardPage() {
    const settings = useRead(SettingController);

    useEffect(() => settings.attach(), [settings]);

    return (
        <div className="board-page">
            <Header />

            <div className="board-page__main">
                <_BoardPage />
            </div>
            <Footer />
        </div>
    );
}



function _BoardPage() {
    const board = useRead(BoardController);
    const regions = useSelect(BoardController, (s) => s.regions);
    const sel = useSelect(BoardController, (s) => s.sel);
    const selValid = useSelect(BoardController, (s) => s.selValid);
    const disabled = useSelect(BoardController, (s) => s.disabled);
    const panning = useSelect(BoardController, (s) => s.panning);
    const zoom = useSelect(BoardController, (s) => s.zoom);
    const contentSize = useSelect(BoardController, (s) => s.contentSize);
    const canvasW = useSelect(BoardController, (s) => s.viewWidth);
    const canvasH = useSelect(BoardController, (s) => s.viewHeight);
    const viewW = useSelect(BoardController, (s) => s.viewW);
    const viewH = useSelect(BoardController, (s) => s.viewH);
    const sx = useSelect(BoardController, (s) => s.sx);
    const sy = useSelect(BoardController, (s) => s.sy);

    const scrollerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useLayoutEffect(() => board.attach(scrollerRef.current!), [board]);
    useLayoutEffect(() => board.applyPendingScroll(), [board, zoom]);

    const theme = useSelect(SettingController, (s) => s.theme);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        const bw = Math.round(canvasW * dpr);
        const bh = Math.round(canvasH * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
            canvas.width = bw;
            canvas.height = bh;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        DrawBoard(ctx, { width: canvasW, height: canvasH, sx, sy, zoom, viewW, viewH, regions });
    }, [canvasW, canvasH, sx, sy, zoom, viewW, viewH, regions, theme]);

    const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (disabled) return;
        if (e.pointerType === "touch" && panning) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        board.beginSelection(e.clientX, e.clientY);
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) board.updateSelection(e.clientX, e.clientY);
    };

    const onPointerEnd = () => board.endSelection();

    const canvasClass = [
        "board-canvas",
        disabled && "board-canvas--disabled",
        panning && "board-canvas--panning",
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="board-viewport">
            <div ref={scrollerRef} className="board-scroller" onScroll={() => board.syncView()}>
                <div style={{ width: contentSize, height: contentSize }}>
                    <div className="board-sticky" style={{ width: canvasW, height: canvasH }}>
                        <canvas
                            ref={canvasRef}
                            className={canvasClass}
                            onPointerDown={onPointerDown}
                            onPointerMove={onPointerMove}
                            onPointerUp={onPointerEnd}
                            onPointerCancel={onPointerEnd}
                            style={{ width: canvasW, height: canvasH }}
                        />
                        <div
                            className="board-layer"
                            style={{ width: viewW, height: viewH, ...cssVars({ "--zoom": zoom }) }}
                        >
                            <RegionImages regions={regions} sx={sx} sy={sy} vw={viewW} vh={viewH} />
                            {sel && <SelectionBox sel={sel} ok={selValid} sx={sx} sy={sy} zoom={zoom} />}
                        </div>
                    </div>
                </div>
            </div>

            <Minimap />
            <ZoomControls />

            <PurchaseDrawer />
        </div>
    );
}
