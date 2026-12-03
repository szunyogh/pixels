import { Controller, locator } from "ctrl-state";
import { StorageService } from "../../services/storage.service";
import { SettingState, Theme } from "./setting.state";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export class SettingController extends Controller<SettingState> {
    protected keepAlive = true;

    private storage = locator.get(StorageService);

    constructor() {
        super(SettingController.initialState());
    }

    private static initialState(): SettingState {
        const storage = locator.get(StorageService);
        const dark = typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;

        return SettingState.create({
            systemTheme: dark ? Theme.Dark : Theme.Light,
            themePreference: storage.loadTheme(),
        });
    }

    attach(): () => void {
        const mq = window.matchMedia(DARK_QUERY);
        const onSystemChange = (e: MediaQueryListEvent) => {
            this.commit(this.state.copyWith({ systemTheme: e.matches ? Theme.Dark : Theme.Light }));
        };

        mq.addEventListener("change", onSystemChange);

        this.commit(this.state);

        return () => {
            mq.removeEventListener("change", onSystemChange);
        };
    }

    setTheme(theme: Theme) {
        this.storage.saveTheme(theme);
        this.commit(this.state.copyWith({ themePreference: theme }));
    }

    toggleTheme() {
        this.setTheme(this.state.isDark ? Theme.Light : Theme.Dark);
    }

    followSystemTheme() {
        this.storage.saveTheme(null);
        this.commit(this.state.copyWith({ themePreference: null }));
    }

    private commit(next: SettingState) {
        this.setState(next);
        document.documentElement.dataset.theme = next.theme;
    }
}