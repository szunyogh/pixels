import type { PointModel } from "../models/point.model";
import { RectModel } from "../models/rect.model";
import { PRICE, SIDE_UNIT } from "./constants";

export class Geometry {
    static readonly instance: typeof Geometry = Geometry;

    private constructor() { }

    static clamp(v: number, lo: number, hi: number): number {
        return Math.min(hi, Math.max(lo, v));
    }

    static area(r: RectModel): number {
        return r.w * r.h;
    }

    static overlaps(a: RectModel, b: RectModel): boolean {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    static sameRect(a: RectModel | null, b: RectModel | null): boolean {
        return !!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
    }

    static toRect({ x, y, w, h }: RectModel): RectModel {
        return new RectModel(x, y, w, h);
    }

    static snapRectFrom(a: PointModel, b: PointModel): RectModel {
        const ax = Math.floor(a.x / SIDE_UNIT), ay = Math.floor(a.y / SIDE_UNIT);
        const bx = Math.floor(b.x / SIDE_UNIT), by = Math.floor(b.y / SIDE_UNIT);
        const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx);
        const y0 = Math.min(ay, by), y1 = Math.max(ay, by);
        return new RectModel(
            x0 * SIDE_UNIT,
            y0 * SIDE_UNIT,
            (x1 - x0 + 1) * SIDE_UNIT,
            (y1 - y0 + 1) * SIDE_UNIT,
        );
    }

    private static segmentOverlap(a0: number, a1: number, b0: number, b1: number): number {
        return Math.min(a1, b1) - Math.max(a0, b0);
    }

    static touchesByEdge(a: RectModel, b: RectModel, minLen: number): boolean {
        const sideBySide =
            (a.x + a.w === b.x || b.x + b.w === a.x) &&
            Geometry.segmentOverlap(a.y, a.y + a.h, b.y, b.y + b.h) >= minLen;
        const stacked =
            (a.y + a.h === b.y || b.y + b.h === a.y) &&
            Geometry.segmentOverlap(a.x, a.x + a.w, b.x, b.x + b.w) >= minLen;
        return sideBySide || stacked;
    }

    static priceOf(r: RectModel): number {
        return Geometry.area(r) * PRICE;
    }
}