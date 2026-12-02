import type { RectModel } from "../models/rect.model";
import type { RegionModel } from "../models/region.model";
import type { SelectionCheck } from "../models/selection_check.model";
import { GRID, MIN_PRICE, SIDE_UNIT } from "./constants";
import { Geometry } from "./geometry";

const fail = (message: string): SelectionCheck => ({ valid: false, message });

const NO_SELECTION = fail("Húzással jelölj ki egy téglalapot.");
const OK: SelectionCheck = { valid: true, message: "Rendben, a kijelölt terület megvásárolható." };

export function checkSelection(sel: RectModel | null, regions: RegionModel[]): SelectionCheck {
    if (!sel) return NO_SELECTION;

    if ([sel.x, sel.y, sel.w, sel.h].some((v) => v % SIDE_UNIT !== 0)) {
        return fail(`A kijelölés nem osztható ${SIDE_UNIT}-tel`);
    }

    if (sel.w < SIDE_UNIT || sel.h < SIDE_UNIT) {
        return fail(`A kijelölés minimum ${SIDE_UNIT}×${SIDE_UNIT} pixel (${MIN_PRICE} Ft)`);
    }

    if (sel.x < 0 || sel.y < 0 || sel.x + sel.w > GRID || sel.y + sel.h > GRID) {
        return fail("A kijelölés kilóg a pályáról");
    }

    if (regions.some((r) => Geometry.overlaps(sel, r))) {
        return fail("A kijelölés ütközik egy meglévő területtel");
    }

    if (regions.length === 0) {
        return sel.x === 0 && sel.y === 0 ? OK : fail("Az első kijelölésnek a (0, 0)-ból kell indulnia");
    }

    return regions.some((r) => Geometry.touchesByEdge(sel, r, SIDE_UNIT))
        ? OK
        : fail("Az új kijelölésnek élben kell csatlakoznia egy meglévő blokkhoz");
}