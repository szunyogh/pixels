import { ConsumerComponent, type ComponentRef } from "ctrl-state";
import { Translation } from "react-i18next";
import { boardController } from "../../../controllers/board/board.controller";
import { Viewport } from "../../../utils/viewport";
import "../../theme/board/zoom_controls.widget.css";

const ZOOM_STEP = 1.35;

export default class ZoomControls extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const zoom = ref.watch(boardController.select((s) => s.zoom));
        const minZoom = ref.watch(boardController.select((s) => s.minZoom));
        const coarse = ref.watch(boardController.select((s) => s.coarse));
        const panning = ref.watch(boardController.select((s) => s.panning));

        const atMin = zoom <= minZoom + Viewport.ZOOM_EPSILON;
        const atMax = zoom >= Viewport.MAX_ZOOM - Viewport.ZOOM_EPSILON;
        const zoomTo = (level: number) => ref.read(boardController).zoomTo(level);
        const wideButtonClass = "zoom-controls__btn zoom-controls__btn--wide";

        return (
            <Translation>
                {(t) => (
                    <div className="board-overlay zoom-controls">
                        <button
                            type="button"
                            className="zoom-controls__btn"
                            onClick={() => zoomTo(zoom / ZOOM_STEP)}
                            disabled={atMin}
                            title={t("zoom.out")}
                        >
                            −
                        </button>
                        <button
                            type="button"
                            className="zoom-controls__btn zoom-controls__btn--level"
                            onClick={() => zoomTo(1)}
                            title={t("zoom.reset")}
                        >
                            {Math.round(zoom * 100)}%
                        </button>
                        <button
                            type="button"
                            className="zoom-controls__btn"
                            onClick={() => zoomTo(zoom * ZOOM_STEP)}
                            disabled={atMax}
                            title={t("zoom.in")}
                        >
                            +
                        </button>

                        <div className="zoom-controls__divider" />
                        <button
                            type="button"
                            className={wideButtonClass}
                            onClick={() => zoomTo(minZoom)}
                            disabled={atMin}
                            title={t("zoom.fullTitle")}
                        >
                            {t("zoom.full")}
                        </button>

                        {coarse && (
                            <>
                                <div className="zoom-controls__divider" />
                                <button
                                    type="button"
                                    className={panning ? wideButtonClass : `${wideButtonClass} zoom-controls__btn--accent`}
                                    onClick={() => ref.read(boardController).togglePanning()}
                                    title={t("zoom.touchTitle")}
                                >
                                    {panning ? t("zoom.move") : t("zoom.select")}
                                </button>
                            </>
                        )}
                    </div>
                )}
            </Translation>
        );
    }
}
