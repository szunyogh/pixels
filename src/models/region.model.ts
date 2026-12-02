import { RectModel } from "./rect.model";

export enum RegionStatus {
    Reserved = "Reserved",
    Sold = "Sold",
}

export interface RegionFields {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
    readonly id: string;
    readonly status: RegionStatus;
    readonly imageUrl: string | null;
    readonly mine: boolean;
    readonly expiresAt: Date | null;
}

export type RegionChanges = Partial<RegionFields>;

export class RegionModel extends RectModel implements RegionFields {
    readonly id: string;
    readonly status: RegionStatus;
    readonly imageUrl: string | null;
    readonly mine: boolean;
    readonly expiresAt: Date | null;

    constructor(init: RegionFields) {
        super(init.x, init.y, init.w, init.h);
        this.id = init.id;
        this.status = init.status;
        this.imageUrl = init.imageUrl ?? null;
        this.mine = init.mine ?? false;
        this.expiresAt = init.expiresAt ?? null;
    }

    static fromJson(json: any): RegionModel {
        const status = json.status as RegionStatus;
        if (!Object.values(RegionStatus).includes(status)) {
            throw new Error(`Unknown status: ${json.status}`);
        }

        let expiresAt: Date | null = null;
        if (json.expiresAt) {
            expiresAt = new Date(json.expiresAt);
            if (Number.isNaN(expiresAt.getTime())) {
                throw new Error(`Invalid expiresAt: ${json.expiresAt}`);
            }
        }

        return new RegionModel({
            x: json.x,
            y: json.y,
            w: json.w,
            h: json.h,
            id: json.id,
            status,
            imageUrl: json.imageUrl,
            mine: json.mine,
            expiresAt,
        });
    }

    toJson() {
        return {
            x: this.x,
            y: this.y,
            w: this.w,
            h: this.h,
            id: this.id,
            status: this.status,
            imageUrl: this.imageUrl,
            mine: this.mine,
            expiresAt: this.expiresAt?.toISOString() ?? null,
        };
    }

    static reserveLocally(rect: RectModel, ttlMs: number): RegionModel {
        return new RegionModel({
            x: rect.x,
            y: rect.y,
            w: rect.w,
            h: rect.h,
            id: crypto.randomUUID(),
            status: RegionStatus.Reserved,
            imageUrl: null,
            mine: true,
            expiresAt: new Date(Date.now() + ttlMs),
        });
    }

    copyWith(changes: RegionChanges): RegionModel {
        const defined = Object.fromEntries(
            Object.entries(changes).filter(([, value]) => value !== undefined),
        ) as RegionChanges;

        return new RegionModel({ ...this, ...defined });
    }
}