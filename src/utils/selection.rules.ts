import type { RectModel } from "../models/rect.model";
import type { RegionModel } from "../models/region.model";
import type { SelectionCheckModel } from "../models/selection_check.model";
import { GRID, SIDE_UNIT } from "./constants";
import { Geometry } from "./geometry";

const fail = (message: string): SelectionCheckModel => ({ valid: false, message });

const NO_SELECTION = fail("check.noSelection");
const OK: SelectionCheckModel = { valid: true, message: "check.ok" };

export function checkSelection(sel: RectModel | null, regions: RegionModel[]): SelectionCheckModel {
    if (!sel) return NO_SELECTION;

    if ([sel.x, sel.y, sel.w, sel.h].some((v) => v % SIDE_UNIT !== 0)) return fail("check.notDivisible");
    if (sel.w < SIDE_UNIT || sel.h < SIDE_UNIT) return fail("check.tooSmall");
    if (sel.x < 0 || sel.y < 0 || sel.x + sel.w > GRID || sel.y + sel.h > GRID) return fail("check.outOfBounds");
    if (regions.some((r) => Geometry.overlaps(sel, r))) return fail("check.overlaps");

    if (regions.length === 0) {
        return sel.x === 0 && sel.y === 0 ? OK : fail("check.firstCorner");
    }

    return regions.some((r) => Geometry.touchesByEdge(sel, r, SIDE_UNIT)) ? OK : fail("check.notAdjacent");
}