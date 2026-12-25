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
    private readonly resolvers = new Map<number, (confirmed: boolean) => void>();

    constructor() {
        super(IndicatorState.create());
    }

    show(options: DialogOptions): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            const id = this.nextId++;
            this.resolvers.set(id, resolve);
            this.state = this.state.copyWith({
                queue: [...this.state.queue, { id, options }],
            });
        });
    }

    success(message: ReactNode, title?: string): Promise<boolean> {
        return this.show({ type: DialogType.Success, message, title });
    }

    warning(message: ReactNode, title?: string): Promise<boolean> {
        return this.show({ type: DialogType.Warning, message, title });
    }

    error(message: ReactNode, title?: string): Promise<boolean> {
        return this.show({ type: DialogType.Error, message, title });
    }

    info(message: ReactNode, title?: string): Promise<boolean> {
        return this.show({ type: DialogType.Info, message, title });
    }

    confirm(message: ReactNode, options: ConfirmOptions = {}): Promise<boolean> {
        return this.show({ type: DialogType.Warning, message, confirm: true, ...options });
    }

    close(confirmed = false) {
        const current = this.state.current;
        if (!current) return;

        this.resolvers.get(current.id)?.(confirmed);
        this.resolvers.delete(current.id);
        this.state = this.state.copyWith({ queue: this.state.queue.slice(1) });
    }

    override dispose(): void {
        for (const resolve of this.resolvers.values()) resolve(false);
        this.resolvers.clear();
    }
}
