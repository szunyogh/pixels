import { Provider } from "ctrl-state";
import { router } from "../core/router";

type AppNavigator = { navigate(to: string): unknown };

export const navigationService = new Provider(() => new NavigationService(router));

export class NavigationService {
    private readonly _router: AppNavigator;

    constructor(router: AppNavigator) {
        this._router = router;
    }

    async go(path: string): Promise<void> {
        await this._router.navigate(path);
    }
}