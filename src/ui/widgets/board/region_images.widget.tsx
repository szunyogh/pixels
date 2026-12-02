import type { RegionModel } from "../../../models/region.model";
import { Viewport } from "../../../utils/viewport";
import "../../theme/board/region_images.widget.css";

type Props = { regions: RegionModel[]; sx: number; sy: number; vw: number; vh: number };

export default function RegionImages({ regions, sx, sy, vw, vh }: Props) {
    return (
        <>
            {regions.map((r) => {
                if (r.status !== "Sold" || !r.imageUrl) return null;
                const left = r.x * Viewport.CELL - sx;
                const top = r.y * Viewport.CELL - sy;
                const w = r.w * Viewport.CELL;
                const h = r.h * Viewport.CELL;
                if (left > vw || top > vh || left + w < 0 || top + h < 0) return null;
                return (
                    <img
                        key={r.id}
                        className="region-image"
                        src={r.imageUrl}
                        alt=""
                        draggable={false}
                        style={{ left, top, width: w, height: h }}
                    />
                );
            })}
        </>
    );
}
