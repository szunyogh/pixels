export enum Theme {
    Light = "light",
    Dark = "dark",
}

export interface SettingFields {
    readonly themePreference: Theme | null;
    readonly systemTheme: Theme;
}

export type SettingChanges = Partial<SettingFields>;

export class SettingState implements SettingFields {
    readonly themePreference: Theme | null;
    readonly systemTheme: Theme;

    private constructor(fields: SettingFields) {
        this.themePreference = fields.themePreference;
        this.systemTheme = fields.systemTheme;
    }

    static create(init: SettingChanges = {}): SettingState {
        return new SettingState({
            themePreference: init.themePreference ?? null,
            systemTheme: init.systemTheme ?? Theme.Dark,
        });
    }

    copyWith(changes: SettingChanges): SettingState {
        const defined = Object.fromEntries(
            Object.entries(changes).filter(([, value]) => value !== undefined),
        ) as SettingChanges;

        return new SettingState({ ...this, ...defined });
    }

    get theme(): Theme {
        return this.themePreference ?? this.systemTheme;
    }

    get isDark(): boolean {
        return this.theme === Theme.Dark;
    }

    get followsSystem(): boolean {
        return this.themePreference === null;
    }
}