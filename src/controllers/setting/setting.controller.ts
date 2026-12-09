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
        let dark = false;
        let themePreference: Theme | null = null;

        try {
            dark = typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;
            themePreference = locator.get(StorageService).loadTheme();
        } catch (e) {
            console.error("[SettingController] Failed to load initial theme", e);
        }

        return SettingState.create({
            systemTheme: dark ? Theme.Dark : Theme.Light,
            themePreference,
        });
    }

    attach(): () => void {
        try {
            const mq = window.matchMedia(DARK_QUERY);
            const onSystemChange = (e: MediaQueryListEvent) => {
                this.commit((state) => state.copyWith({ systemTheme: e.matches ? Theme.Dark : Theme.Light }));
            };

            mq.addEventListener("change", onSystemChange);

            this.commit((state) => state);

            return () => {
                mq.removeEventListener("change", onSystemChange);
            };
        } catch (e) {
            console.error("[SettingController] Failed to attach theme listener", e);
            return () => { };
        }
    }

    setTheme(theme: Theme) {
        try {
            this.storage.saveTheme(theme);
        } catch (e) {
            console.error("[SettingController] Failed to save theme", e);
        }
        this.commit((state) => state.copyWith({ themePreference: theme }));
    }

    toggleTheme() {
        this.setTheme(this.state.isDark ? Theme.Light : Theme.Dark);
    }

    followSystemTheme() {
        try {
            this.storage.saveTheme(null);
        } catch (e) {
            console.error("[SettingController] Failed to save system theme preference", e);
        }
        this.commit((state) => state.copyWith({ themePreference: null }));
    }

    private commit(updater: (current: SettingState) => SettingState) {
        this.changeState(updater);
        document.documentElement.dataset.theme = this.state.theme;
    }
}