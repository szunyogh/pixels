import type { ReactNode } from "react";

export enum DialogType {
    Success = "success",
    Warning = "warning",
    Error = "error",
    Info = "info"
}

export interface DialogOptions {
    readonly type: DialogType;
    readonly message: ReactNode;
    readonly title?: string;
    readonly confirmLabel?: string;
    readonly cancelLabel?: string;
    readonly confirm?: boolean;
    readonly dismissible?: boolean;
}

export interface DialogItem {
    readonly id: number;
    readonly options: DialogOptions;
}

export interface IndicatorFields {
    readonly queue: readonly DialogItem[];
}

export type IndicatorChanges = Partial<IndicatorFields>;

export class IndicatorState implements IndicatorFields {
    readonly queue: readonly DialogItem[];

    private constructor(fields: IndicatorFields) {
        this.queue = fields.queue;
    }

    static create(init: IndicatorChanges = {}): IndicatorState {
        return new IndicatorState({
            queue: init.queue ?? [],
        });
    }

    copyWith(changes: IndicatorChanges): IndicatorState {
        const defined = Object.fromEntries(
            Object.entries(changes).filter(([, value]) => value !== undefined),
        ) as IndicatorChanges;

        return new IndicatorState({ ...this, ...defined });
    }

    get current(): DialogItem | null {
        return this.queue[0] ?? null;
    }

    get isOpen(): boolean {
        return this.queue.length > 0;
    }
}