export const CELL = 6;
export const PAD = 5;

export interface PixelShape {
    cols: number;
    rows: number;
    present: Uint8Array;
    edge: Uint8Array;
    fine: Uint8Array;
    order: Float32Array;
}

export interface PixelPaths {
    cols: number;
    rows: number;
    shadow: string;
    fill: string;
    edge: string;
}

function hash(x: number, y: number, seed: number): number {
    let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

interface CrumbleZone {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    nx: number;
    ny: number;
    strength: number;
}

export function buildShape(width: number, height: number, seed: number): PixelShape {
    const cols = Math.max(Math.ceil(width / CELL), PAD * 2 + 10);
    const rows = Math.max(Math.ceil(height / CELL), PAD * 2 + 10);

    const x0 = PAD;
    const x1 = cols - 1 - PAD;
    const y0 = PAD;
    const y1 = rows - 1 - PAD;
    const innerW = x1 - x0;
    const innerH = y1 - y0;

    const size = cols * rows;
    const present = new Uint8Array(size);
    const edge = new Uint8Array(size);
    const fine = new Uint8Array(size);
    const order = new Float32Array(size);

    const strengths = [1.42, 0.54, 0.92, 1.32, 0.5, 0.84, 1.24, 0.58, 0.96, 0.62];
    const shift = Math.floor(hash(1, 2, seed) * strengths.length);
    const sAt = (idx: number) => strengths[(idx + shift) % strengths.length];

    const rawZones: Array<{ cx: number; cy: number; nx: number; ny: number; strength: number }> = [
        {
            cx: x0 + Math.round(innerW * (0.03 + hash(1, 1, seed) * 0.1)),
            cy: y1,
            nx: -0.45,
            ny: 1,
            strength: sAt(0),
        },
        {
            cx: x0 + Math.round(innerW * (0.28 + hash(2, 1, seed) * 0.16)),
            cy: y1,
            nx: -0.1,
            ny: 1,
            strength: sAt(1),
        },
        {
            cx: x0 + Math.round(innerW * (0.58 + hash(3, 1, seed) * 0.18)),
            cy: y1,
            nx: 0.15,
            ny: 1,
            strength: sAt(2),
        },
        {
            cx: x1 - Math.round(innerW * (0.02 + hash(4, 1, seed) * 0.08)),
            cy: y1,
            nx: 0.5,
            ny: 1,
            strength: sAt(3),
        },
        {
            cx: x1,
            cy: y0 + Math.round(innerH * (0.52 + hash(5, 1, seed) * 0.22)),
            nx: 1,
            ny: 0.2,
            strength: sAt(4),
        },
        {
            cx: x1 - Math.round(innerW * (0.03 + hash(6, 1, seed) * 0.1)),
            cy: y0,
            nx: 0.45,
            ny: -1,
            strength: sAt(5),
        },
        {
            cx: x0 + Math.round(innerW * (0.56 + hash(7, 1, seed) * 0.18)),
            cy: y0,
            nx: 0.1,
            ny: -1,
            strength: sAt(6),
        },
        {
            cx: x0 + Math.round(innerW * (0.24 + hash(8, 1, seed) * 0.18)),
            cy: y0,
            nx: -0.15,
            ny: -1,
            strength: sAt(7),
        },
        {
            cx: x0,
            cy: y0 + Math.round(innerH * (0.14 + hash(9, 1, seed) * 0.2)),
            nx: -1,
            ny: -0.3,
            strength: sAt(8),
        },
        {
            cx: x0,
            cy: y0 + Math.round(innerH * (0.48 + hash(10, 1, seed) * 0.24)),
            nx: -1,
            ny: 0.15,
            strength: sAt(9),
        },
    ];

    const zones: CrumbleZone[] = rawZones.map((z) => ({
        ...z,
        rx: 2.5 + z.strength * 6.2,
        ry: 2.0 + z.strength * 3.7,
    }));

    const cxMid = (x0 + x1) / 2;
    const cyMid = (y0 + y1) / 2;
    const maxDist = Math.hypot(innerW / 2, innerH / 2) || 1;

    for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
            const dx = Math.min(x - x0, x1 - x);
            const dy = Math.min(y - y0, y1 - y);

            if (dx + dy <= 1) continue;

            const depth = Math.min(dx, dy);
            const r = hash(x, y, seed);

            let crumble = 0;
            for (const z of zones) {
                const d = Math.hypot((x - z.cx) / z.rx, (y - z.cy) / z.ry);
                if (d < 1) {
                    crumble = Math.max(crumble, (1 - d) * z.strength);
                }
            }

            if (crumble > 0 && depth < 5) {
                const depthFactor =
                    depth === 0
                        ? 1.55
                        : depth === 1
                            ? 1.05
                            : depth === 2
                                ? 0.65
                                : depth === 3
                                    ? 0.36
                                    : 0.16;
                if (r < crumble * depthFactor) continue;
            }

            const i = y * cols + x;
            present[i] = 1;

            const isOuterPerimeter = depth === 0 || (dx === 1 && dy === 1);
            if (
                isOuterPerimeter ||
                (crumble > 0.3 && depth <= 2 && hash(x, y, seed + 31) < 0.32)
            ) {
                edge[i] = 1;
            }

            const radial = Math.hypot(x - cxMid, y - cyMid) / maxDist;
            order[i] = Math.min(0.68, radial * 0.45 + hash(x, y, seed + 7919) * 0.23);
        }
    }

    const isDebrisOccupied = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < cols && y < rows && present[y * cols + x] === 1;

    const placeDebris = (px: number, py: number, isEdge: boolean, animOrder: number) => {
        if (px < 0 || py < 0 || px >= cols || py >= rows) return;
        if (px >= x0 && px <= x1 && py >= y0 && py <= y1) return;

        const idx = py * cols + px;
        if (present[idx]) return;

        let neighbors = 0;
        if (isDebrisOccupied(px - 1, py)) neighbors++;
        if (isDebrisOccupied(px + 1, py)) neighbors++;
        if (isDebrisOccupied(px, py - 1)) neighbors++;
        if (isDebrisOccupied(px, py + 1)) neighbors++;
        if (neighbors >= 2 && hash(px, py, seed + 404) < 0.82) return;

        present[idx] = 1;
        edge[idx] = isEdge ? 1 : 0;

        const outDist = Math.max(
            Math.max(x0 - px, px - x1, 0),
            Math.max(y0 - py, py - y1, 0),
        );
        if (outDist >= 3 || (outDist === 2 && hash(px, py, seed + 505) < 0.38)) {
            fine[idx] = 1;
        }

        order[idx] = animOrder;
    };

    zones.forEach((z, zi) => {
        const count = Math.round(8 + z.strength * 30);
        const maxReach = Math.min(PAD - 0.2, 1.4 + z.strength * 2.5);

        for (let k = 0; k < count * 2; k++) {
            const s = seed + zi * 257 + k * 19;

            const dist = 0.7 + Math.pow(hash(k, 1, s), 1.3) * maxReach;
            const along = (hash(k, 2, s) - 0.5) * (z.rx * 1.55);

            const px = Math.round(z.cx + z.nx * dist - z.ny * along);
            const py = Math.round(z.cy + z.ny * dist + z.nx * along);

            const isEdge = hash(k, 4, s) < 0.6;
            const animOrder = Math.min(0.96, 0.42 + (dist / PAD) * 0.45 + hash(k, 6, s) * 0.12);

            placeDebris(px, py, isEdge, animOrder);
        }
    });

    for (let k = 0; k < 18; k++) {
        const s = seed + 9001 + k * 37;
        const side = k % 4;
        const offset = 1 + (hash(k, 2, s) < 0.35 ? 1 : 0);
        let px = x0;
        let py = y0;

        if (side === 0) {
            px = x0 + Math.round(hash(k, 1, s) * innerW);
            py = y0 - offset;
        } else if (side === 1) {
            px = x0 + Math.round(hash(k, 1, s) * innerW);
            py = y1 + offset;
        } else if (side === 2) {
            px = x0 - offset;
            py = y0 + Math.round(hash(k, 1, s) * innerH);
        } else {
            px = x1 + offset;
            py = y0 + Math.round(hash(k, 1, s) * innerH);
        }

        placeDebris(px, py, hash(k, 3, s) < 0.68, 0.5 + hash(k, 4, s) * 0.45);
    }

    return { cols, rows, present, edge, fine, order };
}

function maskToPath(
    mask: Uint8Array,
    fine: Uint8Array,
    cols: number,
    rows: number,
    dx = 0,
    dy = 0,
): string {
    let d = '';
    for (let y = 0; y < rows; y++) {
        let x = 0;
        while (x < cols) {
            const idx = y * cols + x;
            if (!mask[idx]) {
                x++;
                continue;
            }
            if (fine[idx]) {
                d += `M${(x + dx) * CELL + 1} ${(y + dy) * CELL + 1}h4v4h-4z`;
                x++;
                continue;
            }
            const start = x;
            while (x < cols && mask[y * cols + x] && !fine[y * cols + x]) x++;
            const len = (x - start) * CELL;
            d += `M${(start + dx) * CELL} ${(y + dy) * CELL}h${len}v${CELL}h${-len}z`;
        }
    }
    return d;
}

export function shapeToPaths(shape: PixelShape, reveal: number): PixelPaths {
    const { cols, rows, present, edge, fine, order } = shape;
    const size = cols * rows;
    const fill = new Uint8Array(size);
    const edges = new Uint8Array(size);
    const shadow = new Uint8Array(size);

    for (let i = 0; i < size; i++) {
        if (!present[i] || order[i] >= reveal) continue;
        if (edge[i]) edges[i] = 1;
        else fill[i] = 1;
        shadow[i] = 1;
    }

    return {
        cols,
        rows,
        shadow: maskToPath(shadow, fine, cols, rows, 1, 1),
        fill: maskToPath(fill, fine, cols, rows),
        edge: maskToPath(edges, fine, cols, rows),
    };
}
