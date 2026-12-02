import type { RectModel } from "../../../models/rect.model";
import { Viewport } from "../../../utils/viewport";
import { cssVars } from "../../theme/css_vars";
import "../../theme/board/selection_box.widget.css";

type Props = { sel: RectModel; ok: boolean; sx: number; sy: number; zoom: number };

export default function SelectionBox({ sel, ok, sx, sy, zoom }: Props) {
    return (
        <div
            className={`selection-box${ok ? "" : " selection-box--invalid"}`}
            style={{
                left: sel.x * Viewport.CELL - sx,
                top: sel.y * Viewport.CELL - sy,
                width: sel.w * Viewport.CELL,
                height: sel.h * Viewport.CELL,
                ...cssVars({ "--zoom": zoom }),
            }}
        />
    );
}
