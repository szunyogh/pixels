import { useRead, useSelect } from "ctrl-state";
import { BoardController } from "../../../controllers/board/board.controller";
import { Viewport } from "../../../utils/viewport";
import "../../theme/board/zoom_controls.widget.css";

const ZOOM_STEP = 1.35;

const Divider = () => <div className="zoom-controls__divider" />;

export default function ZoomControls() {
    const board = useRead(BoardController);
    const zoom = useSelect(BoardController, (s) => s.zoom);
    const minZoom = useSelect(BoardController, (s) => s.minZoom);
    const coarse = useSelect(BoardController, (s) => s.coarse);
    const panning = useSelect(BoardController, (s) => s.panning);

    const atMin = zoom <= minZoom + Viewport.ZOOM_EPSILON;
    const atMax = zoom >= Viewport.MAX_ZOOM - Viewport.ZOOM_EPSILON;

    return (
        <div className="board-overlay zoom-controls">
            <button
                type="button"
                className="zoom-controls__btn"
                onClick={() => board.zoomTo(zoom / ZOOM_STEP)}
                disabled={atMin}
                title="Kicsinyítés"
            >
                −
            </button>
            <button
                type="button"
                className="zoom-controls__btn zoom-controls__btn--level"
                onClick={() => board.zoomTo(1)}
                title="100%-os nézet"
            >
                {Math.round(zoom * 100)}%
            </button>
            <button
                type="button"
                className="zoom-controls__btn"
                onClick={() => board.zoomTo(zoom * ZOOM_STEP)}
                disabled={atMax}
                title="Nagyítás"
            >
                +
            </button>
            <Divider />
            <button
                type="button"
                className="zoom-controls__btn zoom-controls__btn--wide"
                onClick={() => board.zoomTo(minZoom)}
                disabled={atMin}
                title="Teljes szélesség megjelenítése"
            >
                Teljes
            </button>
            {coarse && (
                <>
                    <Divider />
                    <button
                        type="button"
                        className={`zoom-controls__btn zoom-controls__btn--wide${panning ? "" : " zoom-controls__btn--accent"}`}
                        onClick={() => board.togglePanning()}
                        title="Érintős mód váltása"
                    >
                        {panning ? "Mozgatás" : "Kijelölés"}
                    </button>
                </>
            )}
        </div>
    );
}
