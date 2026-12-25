import { ConsumerComponent, type ComponentRef } from "ctrl-state";
import { boardController } from "../../controllers/board/board.controller";
import { settingController } from "../../controllers/setting/setting.controller";
import type { RegionModel } from "../../models/region.model";
import { GRID } from "../../utils/constants";
import { Geometry } from "../../utils/geometry";
import { Viewport } from "../../utils/viewport";
import { canvasTheme } from "../theme/canvas_theme";
import { cssVars } from "../theme/css_vars";
import "../theme/minimap.widget.css";

const SCALE = 1.5;
const SIZE = Math.round(160 * SCALE);
const BORDER = 1;
const PAD = Math.round(6 * SCALE);
const MAP = SIZE - 2 * (BORDER + PAD);
const OUTER_RADIUS = Math.round(9 * SCALE);
const MAP_RADIUS = OUTER_RADIUS - BORDER - PAD;
const FRAME_MIN = Math.round(8 * SCALE);
const CELL_SCALE = MAP / GRID;

const LAYOUT_VARS = cssVars({
    "--mm-size": `${SIZE}px`,
    "--mm-border": `${BORDER}px`,
    "--mm-pad": `${PAD}px`,
    "--mm-map": `${MAP}px`,
    "--mm-radius": `${OUTER_RADIUS}px`,
    "--mm-map-radius": `${MAP_RADIUS}px`,
});

export default class Minimap extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const hidden = ref.watch(boardController.select((s) => s.atMinZoom));

        return (
            <div
                aria-hidden={hidden}
                className={`board-overlay minimap${hidden ? " minimap--hidden" : ""}`}
                style={LAYOUT_VARS}
            >
                <div className="minimap__map">
                    <MinimapCanvas />
                    <ViewportFrame />
                </div>
            </div>
        );
    }
}

class MinimapCanvas extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const regions = ref.watch(boardController.select((s) => s.regions));
        // The palette comes from CSS. Subscribe to theme changes to refresh the bitmap.
        ref.watch(settingController.select((s) => s.theme));

        return (
            <canvas
                className="minimap__canvas"
                ref={(canvas) => {
                    if (canvas) drawRegions(canvas, regions);
                }}
            />
        );
    }
}

function drawRegions(canvas: HTMLCanvasElement, regions: readonly RegionModel[]) {
    const dpr = window.devicePixelRatio || 1;
    const size = Math.round(MAP * dpr);
    if (canvas.width !== size) canvas.width = size;
    if (canvas.height !== size) canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const theme = canvasTheme();
    ctx.fillStyle = theme.boardSurface;
    ctx.fillRect(0, 0, MAP, MAP);

    for (const region of regions) {
        ctx.fillStyle = region.status === "Reserved" ? theme.minimapReserved : theme.minimapTaken;
        ctx.fillRect(
            region.x * CELL_SCALE,
            region.y * CELL_SCALE,
            Math.max(1, region.w * CELL_SCALE),
            Math.max(1, region.h * CELL_SCALE),
        );
    }
}

class ViewportFrame extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const sx = ref.watch(boardController.select((s) => s.sx));
        const sy = ref.watch(boardController.select((s) => s.sy));
        const viewW = ref.watch(boardController.select((s) => s.viewW));
        const viewH = ref.watch(boardController.select((s) => s.viewH));

        const left = toMap(sx);
        const top = toMap(sy);
        const width = Math.max(FRAME_MIN, toMap(sx + viewW) - left);
        const height = Math.max(FRAME_MIN, toMap(sy + viewH) - top);

        return (
            <div
                className="minimap__frame"
                style={{
                    left: Math.min(left, MAP - width),
                    top: Math.min(top, MAP - height),
                    width,
                    height,
                }}
            />
        );
    }
}

function toMap(position: number): number {
    return Geometry.clamp(position, 0, Viewport.WORLD_SIZE) * (MAP / Viewport.WORLD_SIZE);
}
