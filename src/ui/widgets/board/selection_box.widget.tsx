import { StatelessComponent } from "ctrl-state";
import type { RectModel } from "../../../models/rect.model";
import { Viewport } from "../../../utils/viewport";
import { cssVars } from "../../theme/css_vars";
import "../../theme/board/selection_box.widget.css";

interface SelectionBoxProps {
    readonly sel: RectModel;
    readonly ok: boolean;
    readonly sx: number;
    readonly sy: number;
    readonly zoom: number;
}

export default class SelectionBox extends StatelessComponent<SelectionBoxProps> {
    override build() {
        const { sel, ok, sx, sy, zoom } = this.props;
        const cell = Viewport.CELL;

        return (
            <div
                className={ok ? "selection-box" : "selection-box selection-box--invalid"}
                style={{
                    left: sel.x * cell - sx,
                    top: sel.y * cell - sy,
                    width: sel.w * cell,
                    height: sel.h * cell,
                    ...cssVars({ "--zoom": zoom }),
                }}
            />
        );
    }
}
