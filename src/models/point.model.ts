export class PointModel {
    readonly x: number;
    readonly y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    static fromJson(json: any): PointModel {
        return new PointModel(json.x, json.y);
    }

    copyWith(changes: { x?: number; y?: number }): PointModel {
        return new PointModel(changes.x ?? this.x, changes.y ?? this.y);
    }
}