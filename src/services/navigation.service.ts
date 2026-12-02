type AppNavigator = { navigate(to: string): unknown };

export class NavigationService {
    private readonly _router: AppNavigator;

    constructor(router: AppNavigator) {
        this._router = router;
    }

    async go(path: string): Promise<void> {
        await this._router.navigate(path);
    }
}