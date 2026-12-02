import { GRID } from "./constants";
import { Geometry } from "./geometry";

export type ViewportInfo = {
    x: number;
    y: number;
    w: number;
    h: number;
    atMinZoom: boolean;
};

export type Scroll = { x: number; y: number };

type ZoomScrollArgs = {
    scroll: Scroll;
    focal: Scroll;
    size: { w: number; h: number };
    from: number;
    to: number;
};

export class Viewport {
    static readonly instance: typeof Viewport = Viewport;

    private constructor() { }

    static readonly CELL = 30;
    static readonly WORLD_SIZE = GRID * Viewport.CELL;

    static readonly MAX_ZOOM = 4;
    static readonly MIN_ZOOM_FLOOR = 0.01;
    static readonly ZOOM_EPSILON = 0.0001;

    static minZoomFor(viewWidth: number): number {
        return Math.min(
            Viewport.MAX_ZOOM,
            Math.max(Viewport.MIN_ZOOM_FLOOR, viewWidth / Viewport.WORLD_SIZE),
        );
    }

    static scrollAfterZoom({ scroll, focal, size, from, to }: ZoomScrollArgs): Scroll {
        const heightAtFrom = Viewport.WORLD_SIZE * from;
        const worldX = (scroll.x + focal.x) / from;
        const worldY =
            heightAtFrom > size.h
                ? (scroll.y + focal.y) / from
                : (focal.y - (size.h - heightAtFrom) / 2) / from;

        const maxX = Math.max(0, Viewport.WORLD_SIZE * to - size.w);
        const maxY = Math.max(0, Viewport.WORLD_SIZE * to - size.h);

        return {
            x: Geometry.clamp(worldX * to - focal.x, 0, maxX),
            y: Geometry.clamp(worldY * to - focal.y, 0, maxY),
        };
    }
}