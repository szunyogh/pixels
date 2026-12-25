import { Provider } from "ctrl-state";
import { Theme } from "../controllers/setting/setting.state";
import { SavedViewModel } from "../models/saved_view.model";

export enum StorageKind {
    Local = "local",
    Session = "session",
}

export const storageService = new Provider(() => new StorageService());

export class StorageService {
    static readonly KEYS = {
        ownerKey: "pixels.ownerKey",
        boardView: "pixels.board.view",
        theme: "pixels.theme",
    } as const;

    private _ownerKey: string | null = null;

    private _open(kind: StorageKind): Storage {
        return kind === StorageKind.Local ? window.localStorage : window.sessionStorage;
    }

    private _get(key: string, kind: StorageKind): string | null {
        try {
            return this._open(kind).getItem(key);
        } catch {
            console.warn(`StorageService: failed to get key "${key}"`);
            return null;
        }
    }

    private _set(key: string, value: string, kind: StorageKind): void {
        try {
            this._open(kind).setItem(key, value);
        } catch {
            console.warn(`StorageService: failed to set key "${key}"`);
        }
    }

    private _remove(key: string, kind: StorageKind): void {
        try {
            this._open(kind).removeItem(key);
        } catch {
            console.warn(`StorageService: failed to remove key "${key}"`);
        }
    }

    private _randomId(): string {
        if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    }

    getOwnerKey = (): string => {
        if (this._ownerKey) return this._ownerKey;
        this._ownerKey = this._get(StorageService.KEYS.ownerKey, StorageKind.Local) ?? this._randomId();
        this._set(StorageService.KEYS.ownerKey, this._ownerKey, StorageKind.Local);
        return this._ownerKey;
    };

    loadView(): SavedViewModel | null {
        const raw = this._get(StorageService.KEYS.boardView, StorageKind.Session);
        return raw ? SavedViewModel.parse(raw) : null;
    }

    saveView(view: SavedViewModel): void {
        this._set(StorageService.KEYS.boardView, view.serialize(), StorageKind.Session);
    }

    loadTheme(): Theme | null {
        const raw = this._get(StorageService.KEYS.theme, StorageKind.Local);
        return Object.values(Theme).find((t) => t === raw) ?? null;
    }

    saveTheme(theme: Theme | null): void {
        if (theme) this._set(StorageService.KEYS.theme, theme, StorageKind.Local);
        else this._remove(StorageService.KEYS.theme, StorageKind.Local);
    }
}