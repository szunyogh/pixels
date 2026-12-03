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

let cached: { key: string; theme: CanvasTheme } | null = null;

export function canvasTheme(): CanvasTheme {
    const key = document.documentElement.dataset.theme ?? "";
    if (cached && cached.key === key) return cached.theme;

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

    if (theme.boardSurface) cached = { key, theme };
    return theme;
}
