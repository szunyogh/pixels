import { useEffect, useRef } from "react";
import { useSelect } from "ctrl-state";
import { BoardController } from "../../controllers/board/board.controller";
import { GRID } from "../../utils/constants";
import { Geometry } from "../../utils/geometry";
import { Viewport } from "../../utils/viewport";
import "../theme/minimap.widget.css";
import { cssVars } from "../theme/css_vars";
import { canvasTheme } from "../theme/canvas_theme";
import { SettingController } from "../../controllers/setting/setting.controller";

const SCALE = 1.5;

const SIZE = Math.round(160 * SCALE);
const BORDER = 1;
const PAD = Math.round(6 * SCALE);
const MAP = SIZE - 2 * (BORDER + PAD);

const OUTER_RADIUS = Math.round(9 * SCALE);
const MAP_RADIUS = OUTER_RADIUS - BORDER - PAD;
const FRAME_MIN = Math.round(8 * SCALE);

const LAYOUT_VARS = cssVars({
    "--mm-size": `${SIZE}px`,
    "--mm-border": `${BORDER}px`,
    "--mm-pad": `${PAD}px`,
    "--mm-map": `${MAP}px`,
    "--mm-radius": `${OUTER_RADIUS}px`,
    "--mm-map-radius": `${MAP_RADIUS}px`,
});

export default function Minimap() {
    const regions = useSelect(BoardController, (s) => s.regions);
    const vx = useSelect(BoardController, (s) => s.sx);
    const vy = useSelect(BoardController, (s) => s.sy);
    const vw = useSelect(BoardController, (s) => s.viewW);
    const vh = useSelect(BoardController, (s) => s.viewH);
    const hidden = useSelect(BoardController, (s) => s.atMinZoom);

    const canvasRef = useRef<HTMLCanvasElement>(null);

    const theme = useSelect(SettingController, (s) => s.theme);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = window.devicePixelRatio || 1;
        const size = Math.round(MAP * dpr);
        if (canvas.width !== size || canvas.height !== size) {
            canvas.width = size;
            canvas.height = size;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const theme = canvasTheme();

        ctx.fillStyle = theme.boardSurface;
        ctx.fillRect(0, 0, MAP, MAP);

        const k = MAP / GRID;
        for (const r of regions) {
            ctx.fillStyle = r.status === "Reserved" ? theme.minimapReserved : theme.minimapTaken;
            ctx.fillRect(r.x * k, r.y * k, Math.max(1, r.w * k), Math.max(1, r.h * k));
        }
    }, [regions, theme]);

    const k = MAP / Viewport.WORLD_SIZE;
    const left = Geometry.clamp(vx, 0, Viewport.WORLD_SIZE) * k;
    const right = Geometry.clamp(vx + vw, 0, Viewport.WORLD_SIZE) * k;
    const top = Geometry.clamp(vy, 0, Viewport.WORLD_SIZE) * k;
    const bottom = Geometry.clamp(vy + vh, 0, Viewport.WORLD_SIZE) * k;

    const frameW = Math.max(FRAME_MIN, right - left);
    const frameH = Math.max(FRAME_MIN, bottom - top);
    const frameX = Math.min(left, MAP - frameW);
    const frameY = Math.min(top, MAP - frameH);

    return (
        <div
            aria-hidden={hidden}
            className={`board-overlay minimap${hidden ? " minimap--hidden" : ""}`}
            style={LAYOUT_VARS}
        >
            <div className="minimap__map">
                <canvas ref={canvasRef} className="minimap__canvas" />
                <div
                    className="minimap__frame"
                    style={{ left: frameX, top: frameY, width: frameW, height: frameH }}
                />
            </div>
        </div>
    );
}
