export class RectModel {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;

    constructor(x: number, y: number, w: number, h: number) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    static fromJson(json: any): RectModel {
        return new RectModel(json.x, json.y, json.w, json.h);
    }

    toJson() {
        return { x: this.x, y: this.y, w: this.w, h: this.h };
    }

    copyWith(changes: { x?: number; y?: number; w?: number; h?: number }): RectModel {
        return new RectModel(
            changes.x ?? this.x,
            changes.y ?? this.y,
            changes.w ?? this.w,
            changes.h ?? this.h,
        );
    }
}