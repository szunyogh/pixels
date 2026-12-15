export const CELL = 5;
export const PAD = 12;

const BODY = 1;
const DIM = 2;
const MID = 3;
const HOT = 4;
const FAINT = 5;

const DRIFT = 0.35;

const WIND_X = 0.88;
const WIND_Y = -0.48;
const ERODE_MAX = 4.5;
const REACH_MAX = PAD - 1;

export interface PixelShape {
    cols: number;
    rows: number;
    slab: Uint8Array;
    tone: Uint8Array;
    inset: Uint8Array;
    t0: Float32Array;
    ox: Int8Array;
    oy: Int8Array;
    jx: Int8Array;
    jy: Int8Array;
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
    const span = hw * Math.abs(WIND_X) + hh * Math.abs(WIND_Y);

    const size = cols * rows;
    const slab = new Uint8Array(size);
    const tone = new Uint8Array(size);
    const inset = new Uint8Array(size);
    const t0 = new Float32Array(size);
    const ox = new Int8Array(size);
    const oy = new Int8Array(size);
    const jx = new Int8Array(size);
    const jy = new Int8Array(size);

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
            if (inside) {
                const dx = Math.min(x - x0, x1 - x);
                const dy = Math.min(y - y0, y1 - y);
                if (dx + dy <= 1) continue;
            }

            const i = y * cols + x;
            const r1 = hash(x, y, seed + 11);
            const r2 = hash(x, y, seed + 29);
            const r3 = hash(x, y, seed + 53);
            const r4 = hash(x, y, seed + 71);

            const e = ((x - cx) / hw) * WIND_X + ((y - cy) / hh) * WIND_Y;
            const wf = 0.3 + 0.7 * smooth(clamp01((e + 1) / 2));

            const u = x * WIND_X + y * WIND_Y;
            const v = -x * WIND_Y + y * WIND_X;
            const streak = noise2(u / 10, v / 2.4, seed + 5);
            const clump = noise2(x / 2.4, y / 2.4, seed + 97);

            const pa = ((x - cx) * WIND_X + (y - cy) * WIND_Y) / span;
            t0[i] = 0.03 + clamp01((pa + 1) / 2) * 0.45 + r3 * 0.2;

            if (inside) {
                slab[i] = 1;
                const dIn = Math.min(x - x0, x1 - x, y - y0, y1 - y);
                const depth = ERODE_MAX * wf * (0.2 + 1.2 * streak);

                if (depth < 1 || dIn >= depth) {
                    tone[i] = BODY;
                    continue;
                }

                const q = dIn / depth;
                const p = clamp01(q * q * 0.4 + q * 0.6 + (clump - 0.5) * 0.6 * (1 - q));
                if (r1 < p) {
                    tone[i] = q < 0.5 && r2 < 0.35 ? DIM : BODY;
                    inset[i] = q < 0.6 && r3 < 0.5 ? 1 : 0;
                } else if (r2 < 0.28 * wf) {
                    tone[i] = r3 < 0.35 ? HOT : MID;
                    inset[i] = 1;
                } else {
                    tone[i] = 0;
                }
                if (inset[i]) {
                    jx[i] = Math.round((r4 - 0.5) * 2 * inset[i]);
                    jy[i] = Math.round((hash(x, y, seed + 83) - 0.5) * 2 * inset[i]);
                }
                continue;
            }

            const dxo = Math.max(x0 - x, 0, x - x1);
            const dyo = Math.max(y0 - y, 0, y - y1);
            const d = Math.hypot(dxo, dyo);
            const reach = REACH_MAX * wf * (0.25 + 1.15 * streak);
            if (d >= reach) continue;

            const uu = d / reach;
            const keep = Math.pow(1 - uu, 1.35) * (0.45 + 1.1 * clump);
            if (r1 >= keep) continue;

            let tn: number;
            let ins: number;
            if (uu < 0.28) {
                tn = r2 < 0.7 ? BODY : DIM;
                ins = r3 < 0.25 ? 1 : 0;
            } else if (uu < 0.6) {
                tn = r2 < 0.4 ? DIM : r2 < 0.85 ? MID : HOT;
                ins = r3 < 0.45 ? 1 : 0;
            } else {
                tn = r2 < 0.18 ? HOT : r2 < 0.6 ? MID : FAINT;
                ins = r3 < 0.35 ? 1 : r3 < 0.75 ? 2 : 0;
            }
            tone[i] = tn;
            inset[i] = ins;
            if (ins) {
                jx[i] = Math.round((r4 - 0.5) * 2 * ins);
                jy[i] = Math.round((hash(x, y, seed + 83) - 0.5) * 2 * ins);
            }

            const L = Math.max(2, Math.round((2 + r4 * 4 + d * 0.6) * (0.4 + 0.6 * wf)));
            ox[i] = -Math.round(WIND_X * L);
            oy[i] = -Math.round(WIND_Y * L);
        }
    }

    return { cols, rows, slab, tone, inset, t0, ox, oy, jx, jy };
}

export function shapeToPaths(shape: PixelShape, reveal: number): PixelPaths {
    const { cols, rows, slab, tone, inset, t0, ox, oy, jx, jy } = shape;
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
            let ins: number;
            let px = x * CELL;
            let py = y * CELL;

            if (isSlab) {
                tn = reached ? tone[i] : BODY;
                ins = reached ? inset[i] : 0;
            } else {
                tn = reached ? tone[i] : 0;
                ins = inset[i];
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

            if (isSlab && tn === BODY && ins === 0) {
                if (runStart < 0) runStart = x;
                continue;
            }
            flush(x);

            const s = CELL - ins * 2;
            const cx = px + ins + jx[i];
            const cy = py + ins + jy[i];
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