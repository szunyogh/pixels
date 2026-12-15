export const CELL = 4;
export const PAD = 15;

const BODY = 1;
const DIM = 2;
const MID = 3;
const HOT = 4;
const FAINT = 5;

const DRIFT = 0.35;

const WIND_X = 0.88;
const WIND_Y = -0.48;

const ERODE_BASE = 4.5;
const ERODE_CAP = 5;
const REACH_MAX = PAD - 1;

export interface PixelShape {
    cols: number;
    rows: number;
    slab: Uint8Array;
    tone: Uint8Array;
    shrink: Uint8Array;
    t0: Float32Array;
    ox: Int8Array;
    oy: Int8Array;
    jx: Uint8Array;
    jy: Uint8Array;
}

export interface PixelPaths {
    cols: number;
    rows: number;
    body: string;
    dim: string;
    mid: string;
    faint: string;
    hot: string;
}

function hash(x: number, y: number, seed: number): number {
    let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function noise2(x: number, y: number, seed: number): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const a = hash(ix, iy, seed);
    const b = hash(ix + 1, iy, seed);
    const c = hash(ix, iy + 1, seed);
    const d = hash(ix + 1, iy + 1, seed);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}

interface Bite {
    c: number;
    half: number;
    s: number;
}

export function buildShape(width: number, height: number, seed: number): PixelShape {
    const cols = Math.max(Math.ceil(width / CELL), PAD * 2 + 10);
    const rows = Math.max(Math.ceil(height / CELL), PAD * 2 + 10);

    const x0 = PAD;
    const x1 = cols - 1 - PAD;
    const y0 = PAD;
    const y1 = rows - 1 - PAD;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const hw = (x1 - x0) / 2;
    const hh = (y1 - y0) / 2;
    const innerW = x1 - x0;
    const innerH = y1 - y0;
    const span = hw * Math.abs(WIND_X) + hh * Math.abs(WIND_Y);

    const size = cols * rows;
    const slab = new Uint8Array(size);
    const tone = new Uint8Array(size);
    const shrink = new Uint8Array(size);
    const t0 = new Float32Array(size);
    const ox = new Int8Array(size);
    const oy = new Int8Array(size);
    const jx = new Uint8Array(size);
    const jy = new Uint8Array(size);

    const setSize = (i: number, x: number, y: number, s: number) => {
        shrink[i] = s;
        if (s > 0) {
            jx[i] = Math.floor(hash(x, y, seed + 83) * (s + 1));
            jy[i] = Math.floor(hash(x, y, seed + 89) * (s + 1));
        }
    };

    const bites: Bite[][] = [[], [], [], []];
    for (let side = 0; side < 4; side++) {
        const horizontal = side % 2 === 0;
        const start = horizontal ? x0 : y0;
        const len = horizontal ? innerW : innerH;
        const n = 2 + Math.floor(hash(side, 0, seed + 3) * 3);
        for (let k = 0; k < n; k++) {
            const h = side * 16 + k;
            bites[side].push({
                c: start + len * (0.05 + 0.9 * hash(h, 3, seed)),
                half: 10 + hash(h, 4, seed) * 26,
                s: 0.5 + 0.7 * hash(h, 5, seed),
            });
        }
    }

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
            if (inside) {
                const dx = Math.min(x - x0, x1 - x);
                const dy = Math.min(y - y0, y1 - y);
                if (dx + dy <= 2) continue;
            }

            const i = y * cols + x;
            const r1 = hash(x, y, seed + 11);
            const r2 = hash(x, y, seed + 29);
            const r3 = hash(x, y, seed + 53);
            const r4 = hash(x, y, seed + 71);

            const ddx = Math.max(x0 - x, x - x1);
            const ddy = Math.max(y0 - y, y - y1);
            const side = ddx >= ddy ? (x < cx ? 3 : 1) : y < cy ? 0 : 2;
            const lat = side % 2 === 0 ? x : y;
            let b = 0;
            for (const bt of bites[side]) {
                const k = Math.abs(lat - bt.c) / bt.half;
                if (k < 1) b = Math.max(b, smooth(1 - k) * bt.s);
            }

            const e = ((x - cx) / hw) * WIND_X + ((y - cy) / hh) * WIND_Y;
            const wf = 0.4 + 0.6 * smooth(clamp01((e + 0.8) / 1.8));
            const amp = wf * (0.7 + 0.8 * b);

            const u = x * WIND_X + y * WIND_Y;
            const v = -x * WIND_Y + y * WIND_X;
            const streak = noise2(u / 9, v / 2.2, seed + 5);
            const clump = noise2(x / 2.2, y / 2.2, seed + 97);

            const pa = ((x - cx) * WIND_X + (y - cy) * WIND_Y) / span;
            t0[i] = 0.03 + clamp01((pa + 1) / 2) * 0.45 + r3 * 0.2;

            if (inside) {
                slab[i] = 1;
                const dIn = Math.min(x - x0, x1 - x, y - y0, y1 - y);
                const depth = Math.min(ERODE_CAP, ERODE_BASE * amp * (0.3 + 1.0 * streak));

                if (depth < 1 || dIn >= depth) {
                    tone[i] = BODY;
                    continue;
                }

                const q = dIn / depth;
                const p = clamp01(q + (clump - 0.5) * 0.7 * (1 - q));
                if (r1 < p) {
                    tone[i] = q < 0.4 && r2 < 0.3 ? DIM : BODY;
                    setSize(i, x, y, q < 0.35 ? 2 : q < 0.7 ? (r3 < 0.6 ? 1 : 0) : 0);
                } else if (r2 < 0.22 * wf) {
                    tone[i] = r3 < 0.3 ? HOT : MID;
                    setSize(i, x, y, 2);
                } else {
                    tone[i] = 0;
                }
                continue;
            }

            const dxo = Math.max(x0 - x, 0, x - x1);
            const dyo = Math.max(y0 - y, 0, y - y1);
            const d = Math.hypot(dxo, dyo);
            const reach = Math.min(REACH_MAX, REACH_MAX * amp * (0.3 + 1.1 * streak));
            if (d >= reach) continue;

            const border = Math.min(x, y, cols - 1 - x, rows - 1 - y);
            const fade = clamp01(border / 4);

            const uu = d / reach;
            const keep = Math.pow(1 - uu, 1.4) * (0.4 + 1.0 * clump) * fade;
            if (r1 >= keep) continue;

            let tn: number;
            let sh: number;
            if (uu < 0.22) {
                tn = r2 < 0.55 ? DIM : MID;
                sh = r3 < 0.4 ? 2 : 1;
            } else if (uu < 0.65) {
                tn = r2 < 0.2 ? DIM : r2 < 0.7 ? MID : HOT;
                sh = r3 < 0.3 ? 1 : 2;
            } else {
                tn = r2 < 0.25 ? HOT : r2 < 0.7 ? MID : FAINT;
                sh = r3 < 0.35 ? 2 : 3;
            }
            tone[i] = tn;
            setSize(i, x, y, sh);

            const L = Math.max(2, Math.round((2 + r4 * 5 + d * 0.8) * (0.4 + 0.6 * wf)));
            ox[i] = -Math.round(WIND_X * L);
            oy[i] = -Math.round(WIND_Y * L);
        }
    }

    return { cols, rows, slab, tone, shrink, t0, ox, oy, jx, jy };
}

export function shapeToPaths(shape: PixelShape, reveal: number): PixelPaths {
    const { cols, rows, slab, tone, shrink, t0, ox, oy, jx, jy } = shape;
    const out = { body: '', dim: '', mid: '', faint: '', hot: '' };

    for (let y = 0; y < rows; y++) {
        let runStart = -1;
        const flush = (end: number) => {
            if (runStart < 0) return;
            const len = (end - runStart) * CELL;
            out.body += `M${runStart * CELL} ${y * CELL}h${len}v${CELL}h${-len}z`;
            runStart = -1;
        };

        for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            const isSlab = slab[i] === 1;
            const reached = reveal >= t0[i];

            let tn: number;
            let sh: number;
            let px = x * CELL;
            let py = y * CELL;

            if (isSlab) {
                tn = reached ? tone[i] : BODY;
                sh = reached ? shrink[i] : 0;
            } else {
                tn = reached ? tone[i] : 0;
                sh = shrink[i];
                if (tn !== 0) {
                    const q = Math.min(1, (reveal - t0[i]) / DRIFT);
                    const e = 1 - Math.pow(1 - q, 3);
                    px = Math.round((x + ox[i] * (1 - e)) * CELL);
                    py = Math.round((y + oy[i] * (1 - e)) * CELL);
                }
            }

            if (tn === 0) {
                flush(x);
                continue;
            }

            if (isSlab && tn === BODY && sh === 0) {
                if (runStart < 0) runStart = x;
                continue;
            }
            flush(x);

            const s = CELL - sh;
            const cx = px + jx[i];
            const cy = py + jy[i];
            const d = `M${cx} ${cy}h${s}v${s}h${-s}z`;
            if (tn === BODY) out.body += d;
            else if (tn === DIM) out.dim += d;
            else if (tn === MID) out.mid += d;
            else if (tn === HOT) out.hot += d;
            else out.faint += d;
        }
        flush(cols);
    }

    return { cols, rows, ...out };
}