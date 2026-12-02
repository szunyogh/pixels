import type { RegionModel } from "../../../models/region.model";
import { GRID } from "../../../utils/constants";
import { Viewport } from "../../../utils/viewport";
import { canvasTheme } from "../../theme/canvas_theme";

type DrawParams = {
    width: number;
    height: number;
    sx: number;
    sy: number;
    zoom: number;
    viewW: number;
    viewH: number;
    regions: RegionModel[];
};

export function DrawBoard(ctx: CanvasRenderingContext2D, p: DrawParams) {
    const { width, height, sx, sy, zoom, viewW, viewH, regions } = p;
    const theme = canvasTheme();

    ctx.fillStyle = theme.boardBackdrop;
    ctx.fillRect(0, 0, width, height);

    const px = (c: number) => (c * Viewport.CELL - sx) * zoom;
    const py = (r: number) => (r * Viewport.CELL - sy) * zoom;

    ctx.fillStyle = theme.boardSurface;
    ctx.fillRect(px(0), py(0), Viewport.WORLD_SIZE * zoom, Viewport.WORLD_SIZE * zoom);

    const screenCell = Viewport.CELL * zoom;
    const step = screenCell >= 6 ? 1 : screenCell >= 2 ? 5 : 25;

    const c0 = Math.max(0, Math.floor(sx / Viewport.CELL / step) * step);
    const c1 = Math.min(GRID, Math.ceil((sx + viewW) / Viewport.CELL));
    const r0 = Math.max(0, Math.floor(sy / Viewport.CELL / step) * step);
    const r1 = Math.min(GRID, Math.ceil((sy + viewH) / Viewport.CELL));

    const topY = py(Math.max(0, Math.floor(sy / Viewport.CELL)));
    const botY = py(Math.min(GRID, Math.ceil((sy + viewH) / Viewport.CELL)));
    const leftX = px(Math.max(0, Math.floor(sx / Viewport.CELL)));
    const rightX = px(Math.min(GRID, Math.ceil((sx + viewW) / Viewport.CELL)));

    ctx.lineWidth = 1;
    ctx.strokeStyle = step === 1 ? theme.gridLine : theme.gridLineMajor;
    ctx.beginPath();
    for (let c = c0; c <= c1; c += step) {
        const x = Math.round(px(c)) + 0.5;
        ctx.moveTo(x, topY);
        ctx.lineTo(x, botY);
    }
    for (let r = r0; r <= r1; r += step) {
        const y = Math.round(py(r)) + 0.5;
        ctx.moveTo(leftX, y);
        ctx.lineTo(rightX, y);
    }
    ctx.stroke();

    for (const r of regions) {
        if (r.status !== "Reserved") continue;
        const x = px(r.x);
        const y = py(r.y);
        const w = r.w * Viewport.CELL * zoom;
        const h = r.h * Viewport.CELL * zoom;
        if (x > width || y > height || x + w < 0 || y + h < 0) continue;

        ctx.fillStyle = theme.reservedFill;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = theme.reservedStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
    }
}
