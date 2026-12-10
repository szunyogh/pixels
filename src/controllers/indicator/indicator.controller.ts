import type { ReactNode } from "react";
import { Controller } from "ctrl-state";
import { type DialogOptions, DialogType, IndicatorState } from "./indicator.state";

export interface ConfirmOptions {
    title?: string;
    confirmLabel?: string;
    cancelLabel?: string;
}

export class IndicatorController extends Controller<IndicatorState> {
    protected keepAlive = true;

    private nextId = 0;
    private resolvers = new Map<number, (confirmed: boolean) => void>();

    constructor() {
        super(IndicatorState.create());
    }

    show(options: DialogOptions): Promise<boolean> {
        return new Promise<boolean>((resolve) => {
            const id = this.nextId++;
            this.resolvers.set(id, resolve);
            this.changeState((state) =>
                state.copyWith({ queue: [...state.queue, { id, options }] }),
            );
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
        this.changeState((state) => state.copyWith({ queue: state.queue.slice(1) }));
    }
}