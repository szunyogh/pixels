import { useRead, useSelect } from "ctrl-state";
import { PixelDialog } from "./dialog.widget";
import { IndicatorController } from "../../controllers/indicator/indicator.controller";

export function Indicator() {
    const current = useSelect(IndicatorController, (c) => c.current);
    const controller = useRead(IndicatorController);

    if (!current) return null;

    return (
        <PixelDialog
            key={current.id}
            open
            {...current.options}
            onClose={(confirmed) => controller.close(confirmed)}
        />
    );
}