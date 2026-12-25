import { ConsumerComponent, type ComponentRef } from "ctrl-state";
import { indicatorController } from "../../controllers/indicator/indicator.controller";
import { PixelDialog } from "./dialog.widget";

export class Indicator extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const current = ref.watch(indicatorController.select((s) => s.current));
        if (!current) return null;

        return (
            <PixelDialog
                key={current.id}
                {...current.options}
                open
                onClose={(confirmed) => ref.read(indicatorController).close(confirmed, current.id)}
            />
        );
    }
}
