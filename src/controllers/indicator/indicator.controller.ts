import type { ReactNode } from "react";
import { type DialogOptions, DialogType, IndicatorState } from "./indicator.state";
import { StateNotifier, StateNotifierProvider } from "ctrl-state";

export interface ConfirmOptions {
    title?: string;
    confirmLabel?: string;
    cancelLabel?: string;
}
export const indicatorController = new StateNotifierProvider(() => new IndicatorController());
class IndicatorController extends StateNotifier<IndicatorState> {
    private nextId = 0;
    private disposed = false;
    private readonly resolvers = new Map<number, (confirmed: boolean) => void>();

    constructor() {
        super(IndicatorState.create());
    }

    show(options: DialogOptions): Promise<boolean> {
        if (this.disposed) return Promise.resolve(false);
        return new Promise<boolean>((resolve) => {
            const id = this.nextId++;
            this.resolvers.set(id, resolve);
            this.state = this.state.copyWith({
                queue: [...this.state.queue, { id, options }],
            });
        });
    }

    private notify(type: DialogType, message: ReactNode, title?: string): Promise<boolean> {
        return this.show(title === undefined ? { type, message } : { type, message, title });
    }

    success(message: ReactNode, title?: string): Promise<boolean> {
        return this.notify(DialogType.Success, message, title);
    }

    warning(message: ReactNode, title?: string): Promise<boolean> {
        return this.notify(DialogType.Warning, message, title);
    }

    error(message: ReactNode, title?: string): Promise<boolean> {
        return this.notify(DialogType.Error, message, title);
    }

    info(message: ReactNode, title?: string): Promise<boolean> {
        return this.notify(DialogType.Info, message, title);
    }

    confirm(message: ReactNode, options: ConfirmOptions = {}): Promise<boolean> {
        return this.show({ type: DialogType.Warning, message, confirm: true, ...options });
    }

    close(confirmed = false, expectedId?: number): void {
        const current = this.state.current;
        if (this.disposed || !current || (expectedId !== undefined && current.id !== expectedId)) return;

        this.resolvers.get(current.id)?.(confirmed);
        this.resolvers.delete(current.id);
        this.state = this.state.copyWith({ queue: this.state.queue.slice(1) });
    }

    override dispose(): void {
        this.disposed = true;
        for (const resolve of this.resolvers.values()) resolve(false);
        this.resolvers.clear();
    }
}
