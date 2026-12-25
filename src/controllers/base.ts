import { StateNotifier } from "ctrl-state";
import { navigationService } from "../services/navigation.service";
import { indicatorController } from "./indicator/indicator.controller";

export abstract class BaseController<T> extends StateNotifier<T> {
    changeState(updater: (current: T) => T): void {
        this.state = updater(this.state);
    }

    get navigator() {
        return this.ref.read(navigationService);
    }

    get indicator() {
        return this.ref.read(indicatorController);
    }
}