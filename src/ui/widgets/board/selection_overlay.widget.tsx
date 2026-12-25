import { ConsumerStatefulComponent, type ComponentRef } from "ctrl-state";
import { Translation } from "react-i18next";
import { boardController } from "../../../controllers/board/board.controller";
import { indicatorController } from "../../../controllers/indicator/indicator.controller";
import { purchaseController } from "../../../controllers/purchase/purchase.controller";
import { Viewport } from "../../../utils/viewport";
import SelectionBox from "./selection_box.widget";

export default class SelectionOverlay extends ConsumerStatefulComponent<{
    sx: number;
    sy: number;
    zoom: number;
}> {
    override initState(): void {
        document.addEventListener("keydown", this.onKeyDown);
    }

    override dispose(): void {
        document.removeEventListener("keydown", this.onKeyDown);
    }

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        if (event.repeat || event.isComposing || event.defaultPrevented) return;
        if (event.cancelBubble) return;

        if (this.clearSelection()) {
            event.preventDefault();
        }
    };

    private readonly clearSelection = (): boolean => {
        const board = this.ref.read(boardController);

        if (!board.state.sel || board.state.disabled) return false;
        if (this.ref.read(purchaseController).state.open) return false;
        if (this.ref.read(indicatorController).state.isOpen) return false;
        if (document.querySelector('[aria-modal="true"]:not([aria-hidden="true"]), dialog[open]')) {
            return false;
        }

        board.clearSelection();
        return true;
    };

    override consume(ref: ComponentRef) {
        const sel = ref.watch(boardController.select((s) => s.sel));
        const ok = ref.watch(boardController.select((s) => s.selValid));
        const dragging = ref.watch(boardController.select((s) => !!s.anchor));
        const disabled = ref.watch(boardController.select((s) => s.disabled));
        const coarse = ref.watch(boardController.select((s) => s.coarse));
        const vw = ref.watch(boardController.select((s) => s.viewW));
        const vh = ref.watch(boardController.select((s) => s.viewH));

        const drawerOpen = ref.watch(purchaseController.select((s) => s.open));
        const dialogOpen = ref.watch(indicatorController.select((s) => s.isOpen));

        if (!sel) return null;

        const { sx, sy, zoom } = this.props;
        const cell = Viewport.CELL;
        const size = coarse ? 40 : 30;
        const scaledSize = size / zoom;

        const left = sel.x * cell - sx;
        const top = sel.y * cell - sy;
        const right = left + sel.w * cell;
        const bottom = top + sel.h * cell;

        const visible = right > 0 && bottom > 0 && left < vw && top < vh;

        const showCloseButton =
            visible && !dragging && !disabled && !drawerOpen && !dialogOpen;

        const buttonX = Math.max(0, Math.min(right - scaledSize / 2, vw - scaledSize));
        const buttonY = Math.max(0, Math.min(top - scaledSize / 2, vh - scaledSize));

        return (
            <>
                <SelectionBox sel={sel} ok={ok} sx={sx} sy={sy} zoom={zoom} />

                {showCloseButton && (
                    <Translation
                        children={(t) => {
                            const label = t("board.clearSelection", "Kijelölés törlése");

                            return (
                                <button
                                    ref={(button) => {
                                        const box = button?.previousElementSibling;
                                        if (!button || !box) return;

                                        const css = getComputedStyle(box);

                                        if (css.borderTopStyle !== "none") {
                                            button.style.backgroundColor = css.borderTopColor;
                                        } else if (css.outlineStyle !== "none") {
                                            button.style.backgroundColor = css.outlineColor;
                                        }
                                    }}
                                    type="button"
                                    aria-label={label}
                                    aria-keyshortcuts="Escape"
                                    title={`${label} (Esc)`}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        this.clearSelection();
                                    }}
                                    style={{
                                        position: "absolute",
                                        left: buttonX,
                                        top: buttonY,
                                        width: size,
                                        height: size,
                                        transform: `scale(${1 / zoom})`,
                                        transformOrigin: "top left",
                                        display: "grid",
                                        placeItems: "center",
                                        boxSizing: "border-box",
                                        padding: 0,
                                        border: "none",
                                        borderRadius: "50%",
                                        backgroundColor: ok ? "#00c853" : "#dc3545",
                                        color: "#fff",
                                        boxShadow: "0 1px 5px #0005",
                                        fontSize: 22,
                                        fontWeight: 600,
                                        lineHeight: 1,
                                        cursor: "pointer",
                                        pointerEvents: "auto",
                                        touchAction: "manipulation",
                                        userSelect: "none",
                                        zIndex: 10,
                                    }}
                                >
                                    ×
                                </button>
                            );
                        }}
                    />
                )}
            </>
        );
    }
}