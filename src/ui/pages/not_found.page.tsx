import { Link } from "react-router";
import "../theme/not_found_page.css";

type PixelTone = "solid" | "primary" | "reserved" | "invalid" | "faint";

interface PixelBlock {
    x: number;
    y: number;
    size?: number;
    tone?: PixelTone;
    drift?: 1 | 2 | 3;
}

const PIXEL_404: readonly PixelBlock[] = [
    { x: 24, y: 0 },
    { x: 36, y: 0 },
    { x: 12, y: 12 },
    { x: 36, y: 12 },
    { x: -10, y: 17, size: 9, tone: "primary", drift: 3 },
    { x: 36, y: 24 },
    { x: 0, y: 36 },
    { x: 12, y: 36 },
    { x: 24, y: 36 },
    { x: 36, y: 36 },
    { x: 48, y: 36 },
    { x: 36, y: 48 },
    { x: 36, y: 60 },
    { x: 35, y: 76, size: 8, tone: "faint", drift: 2 },

    { x: 96, y: 0 },
    { x: 108, y: 0 },
    { x: 124, y: -9, size: 8, tone: "primary", drift: 1 },
    { x: 84, y: 12 },
    { x: 132, y: 12 },
    { x: 84, y: 24 },
    { x: 132, y: 24 },
    { x: 84, y: 36 },
    { x: 132, y: 36 },
    { x: 84, y: 48 },
    { x: 132, y: 48 },
    { x: 74, y: 65, size: 8, tone: "reserved", drift: 3 },
    { x: 132, y: 60 },
    { x: 96, y: 72 },
    { x: 108, y: 72 },
    { x: 120, y: 72 },

    { x: 192, y: 0 },
    { x: 213, y: -7, size: 9, tone: "primary", drift: 1 },
    { x: 228, y: -13, size: 6, tone: "invalid", drift: 2 },
    { x: 180, y: 12 },
    { x: 215, y: 10, size: 9, tone: "solid", drift: 2 },
    { x: 231, y: 4, size: 6, tone: "primary", drift: 1 },
    { x: 168, y: 24 },
    { x: 204, y: 24 },
    { x: 168, y: 36 },
    { x: 180, y: 36 },
    { x: 192, y: 36 },
    { x: 204, y: 36 },
    { x: 226, y: 34, size: 9, tone: "reserved", drift: 2 },
    { x: 240, y: 29, size: 6, tone: "primary", drift: 1 },
    { x: 204, y: 48 },
    { x: 213, y: 62, size: 8, tone: "invalid", drift: 3 },
    { x: 204, y: 72 },
    { x: 219, y: 79, size: 5, tone: "faint", drift: 2 },
] as const;

export default function NotFoundPage() {
    return (
        <main className="not-found-page">
            <section className="not-found-card" aria-labelledby="not-found-title">
                <h1 id="not-found-title" className="not-found-headline">
                    A keresett oldal nem létezik.
                </h1>

                <div className="not-found-stage">
                    <span className="not-found-spark not-found-spark--1" aria-hidden="true" />
                    <span className="not-found-spark not-found-spark--2" aria-hidden="true" />
                    <span className="not-found-spark not-found-spark--3" aria-hidden="true" />
                    <span className="not-found-spark not-found-spark--4" aria-hidden="true" />
                    <span className="not-found-spark not-found-spark--5" aria-hidden="true" />

                    <p className="not-found-eyebrow">ERROR</p>

                    <svg
                        className="not-found-svg"
                        viewBox="-22 -18 274 106"
                        role="img"
                        aria-label="404"
                    >
                        {PIXEL_404.map((px, i) => {
                            const size = px.size ?? 10;
                            const tone = px.tone ?? "solid";
                            const driftClass = px.drift ? ` px-drift-${px.drift}` : "";

                            return (
                                <rect
                                    key={i}
                                    x={px.x}
                                    y={px.y}
                                    width={size}
                                    height={size}
                                    rx={1.5}
                                    className={`px-${tone}${driftClass}`}
                                />
                            );
                        })}
                    </svg>

                    <p className="not-found-sublabel">OLDAL NEM TALÁLHATÓ</p>
                </div>

                <p className="not-found-text">
                    Ez a koordináta vagy útvonal üres. Lehet, hogy elgépelted a címet, vagy az
                    oldal időközben áthelyezésre került.
                </p>

                <div className="not-found-actions">
                    <Link to="/" className="btn btn-filled not-found-link">
                        Vissza a táblához
                    </Link>
                </div>
            </section>
        </main>
    );
}