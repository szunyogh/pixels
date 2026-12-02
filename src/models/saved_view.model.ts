export enum StorageKind {
    Local = "local",
    Session = "session",
}

export class SavedViewModel {
    readonly zoom: number;
    readonly x: number;
    readonly y: number;

    constructor(zoom: number, x: number, y: number) {
        this.zoom = zoom;
        this.x = x;
        this.y = y;
    }

    copyWith(changes: { zoom?: number; x?: number; y?: number }): SavedViewModel {
        return new SavedViewModel(changes.zoom ?? this.zoom, changes.x ?? this.x, changes.y ?? this.y);
    }

    serialize(): string {
        return JSON.stringify({ zoom: this.zoom, x: this.x, y: this.y });
    }

    static parse(raw: string): SavedViewModel | null {
        try {
            const v = JSON.parse(raw) as Partial<Record<"zoom" | "x" | "y", unknown>>;
            if (
                SavedViewModel.isFiniteNumber(v.zoom) &&
                v.zoom > 0 &&
                SavedViewModel.isFiniteNumber(v.x) &&
                SavedViewModel.isFiniteNumber(v.y)
            ) {
                return new SavedViewModel(v.zoom, v.x, v.y);
            }

            return null;
        } catch {
            return null;
        }
    }

    private static isFiniteNumber(n: unknown): n is number {
        return typeof n === "number" && Number.isFinite(n);
    }
}