import { StateNotifierProvider } from "ctrl-state";
import { storageService } from "../../services/storage.service";
import { BaseController } from "../base";
import { SettingState, Theme } from "./setting.state";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export const settingController = new StateNotifierProvider(() => new SettingController());

class SettingController extends BaseController<SettingState> {
    private media: MediaQueryList | null = null;

    constructor() {
        super(SettingState.create({ systemTheme: Theme.Light }));
    }

    override init(): void {
        let themePreference: Theme | null = null;
        try {
            themePreference = this.ref.read(storageService).loadTheme() ?? null;
        } catch (error) {
            console.error("[SettingController] Failed to load theme", error);
        }

        if (typeof window !== "undefined" && window.matchMedia) {
            this.media = window.matchMedia(DARK_QUERY);
            this.media.addEventListener("change", this.onSystemTheme);
        }

        this.commit(this.state.copyWith({
            themePreference,
            systemTheme: this.media?.matches ? Theme.Dark : Theme.Light,
        }));
    }

    override dispose(): void {
        this.media?.removeEventListener("change", this.onSystemTheme);
        this.media = null;
    }

    setTheme(theme: Theme): void {
        this.savePreference(theme);
    }

    toggleTheme(): void {
        this.setTheme(this.state.isDark ? Theme.Light : Theme.Dark);
    }

    followSystemTheme(): void {
        this.savePreference(null);
    }

    private savePreference(themePreference: Theme | null): void {
        try {
            this.ref.read(storageService).saveTheme(themePreference);
        } catch (error) {
            console.error("[SettingController] Failed to save theme", error);
        }
        this.commit(this.state.copyWith({ themePreference }));
    }

    private readonly onSystemTheme = (event: MediaQueryListEvent) => {
        const systemTheme = event.matches ? Theme.Dark : Theme.Light;
        this.commit(this.state.copyWith({ systemTheme }));
    };

    private commit(next: SettingState): void {
        if (typeof document !== "undefined" && document.documentElement.dataset.theme !== next.theme) {
            document.documentElement.dataset.theme = next.theme;
        }
        this.state = next;
    }
}
