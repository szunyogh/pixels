import { StatelessComponent } from "ctrl-state";
import type { RegionModel } from "../../../models/region.model";
import { Viewport } from "../../../utils/viewport";
import "../../theme/board/region_images.widget.css";

interface RegionImagesProps {
    readonly regions: readonly RegionModel[];
    readonly sx: number;
    readonly sy: number;
    readonly vw: number;
    readonly vh: number;
}

export default class RegionImages extends StatelessComponent<RegionImagesProps> {
    override build() {
        const { regions, sx, sy, vw, vh } = this.props;
        const cell = Viewport.CELL;
        const images = [];

        for (const region of regions) {
            if (region.status !== "Sold" || !region.imageUrl) continue;

            const left = region.x * cell - sx;
            const top = region.y * cell - sy;
            if (left > vw || top > vh) continue;

            const width = region.w * cell;
            const height = region.h * cell;
            if (left + width < 0 || top + height < 0) continue;

            images.push(
                <img
                    key={region.id}
                    className="region-image"
                    src={region.imageUrl}
                    alt=""
                    draggable={false}
                    style={{ left, top, width, height }}
                />,
            );
        }

        return images;
    }
}
