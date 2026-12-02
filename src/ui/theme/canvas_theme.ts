export type CanvasTheme = {
    boardBackdrop: string;
    boardSurface: string;
    gridLine: string;
    gridLineMajor: string;
    reservedFill: string;
    reservedStroke: string;
    minimapTaken: string;
    minimapReserved: string;
};

let cached: CanvasTheme | null = null;

export function canvasTheme(): CanvasTheme {
    if (cached) return cached;

    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(name).trim();

    const theme: CanvasTheme = {
        boardBackdrop: read("--board-backdrop"),
        boardSurface: read("--board-surface"),
        gridLine: read("--grid-line"),
        gridLineMajor: read("--grid-line-major"),
        reservedFill: read("--reserved-fill"),
        reservedStroke: read("--reserved-stroke"),
        minimapTaken: read("--minimap-taken"),
        minimapReserved: read("--minimap-reserved"),
    };

    if (theme.boardSurface) cached = theme;
    return theme;
}

export function resetCanvasTheme() {
    cached = null;
}
