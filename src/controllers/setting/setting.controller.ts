import { StateNotifierProvider } from "ctrl-state";
import { storageService } from "../../services/storage.service";
import { BaseController } from "../base";
import { SettingState, Theme } from "./setting.state";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export const settingController = new StateNotifierProvider(() => new SettingController());

class SettingController extends BaseController<SettingState> {
    private removeSystemListener?: () => void;

    constructor() {
        super(SettingState.create({ systemTheme: Theme.Light }));
    }

    private get storage() {
        return this.ref.read(storageService);
    }

    init() {
        this.loadPreference();
        this.listenSystemTheme();
    }

    dispose() {
        this.removeSystemListener?.();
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

    private loadPreference() {
        try {
            const themePreference = this.storage.loadTheme();
            this.commit((state) => state.copyWith({ themePreference }));
        } catch (e) {
            console.error("[SettingController] Failed to load saved theme", e);
        }
    }

    private listenSystemTheme() {
        try {
            const mq = window.matchMedia(DARK_QUERY);
            const apply = (dark: boolean) => {
                this.commit((state) => state.copyWith({ systemTheme: dark ? Theme.Dark : Theme.Light }));
            };
            const onChange = (e: MediaQueryListEvent) => apply(e.matches);

            apply(mq.matches);
            mq.addEventListener("change", onChange);
            this.removeSystemListener = () => mq.removeEventListener("change", onChange);
        } catch (e) {
            console.error("[SettingController] Failed to attach theme listener", e);
        }
    }

    private commit(updater: (current: SettingState) => SettingState) {
        this.changeState(updater);
        document.documentElement.dataset.theme = this.state.theme;
    }
}