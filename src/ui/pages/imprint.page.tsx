import "../theme/imprint.css";
import type { ReactNode } from "react";

type RowType = "email" | "url";

interface Row {
    label: string;
    value: string;
    type?: RowType;
}

const LAST_UPDATED = "2026. december 4.";

const PROVIDER: Row[] = [
    { label: "Szolgáltató neve", value: "[Cégnév Kft. / Név e.v.]" },
    { label: "Székhely", value: "[Irányítószám Város, Utca Házszám]" },
    { label: "Adószám", value: "[00000000-0-00]" },
    { label: "E-mail", value: "[kapcsolat@oldal-cime.hu]", type: "email" },
    { label: "Weboldal címe", value: "[https://oldal-cime.hu]", type: "url" },
];

const HOSTING: Row[] = [
    { label: "Tárhelyszolgáltató neve", value: "[Név / cégnév]" },
    { label: "Tárhelyszolgáltató címe", value: "[Irányítószám Város, Utca Házszám]" },
];

const PAYMENT: Row[] = [
    { label: "Fizetési szolgáltató", value: "Stripe Payments Europe, Limited" },
    {
        label: "Cím",
        value: "One Wilton Park, Wilton Place, Dublin 2, D02 FX04, Írország",
    },
];

const isPlaceholder = (value: string): boolean => value.includes("[");

function Value({ value, type }: Pick<Row, "value" | "type">) {
    if (isPlaceholder(value)) return <span className="imp-ph">{value}</span>;
    if (type === "email") return <a href={`mailto:${value}`}>{value}</a>;
    if (type === "url")
        return (
            <a href={value} target="_blank" rel="noopener noreferrer">
                {value}
            </a>
        );
    return <>{value}</>;
}

function DataList({ rows }: { rows: Row[] }) {
    return (
        <dl className="imp-dl">
            {rows.map((row) => (
                <div className="imp-row" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>
                        <Value value={row.value} type={row.type} />
                    </dd>
                </div>
            ))}
        </dl>
    );
}

function Card({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="imp-card" aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            {children}
        </section>
    );
}

export default function ImprintPage() {
    const hasPlaceholders = [...PROVIDER, ...HOSTING].some((row) =>
        isPlaceholder(row.value),
    );

    return (
        <main className="imp-page">
            <div className="imp-wrap">
                <header className="imp-header">
                    <h1>Impresszum</h1>
                    <div className="imp-meta">
                        <span className="chip">Frissítve: {LAST_UPDATED}</span>
                    </div>
                </header>

                {hasPlaceholders && (
                    <div className="notice notice--error imp-notice" role="alert">
                        <span aria-hidden="true">⚠</span>
                        <span>
                            Az impresszum még kitöltetlen adatokat tartalmaz. Közzététel előtt
                            pótold a narancssárga, [szögletes zárójeles] mezőket.
                        </span>
                    </div>
                )}

                <Card id="szolgaltato" title="Szolgáltató adatai">
                    <DataList rows={PROVIDER} />
                </Card>

                <Card id="tarhely" title="Tárhelyszolgáltató adatai">
                    <DataList rows={HOSTING} />
                </Card>

                <Card id="fizetes" title="Fizetési szolgáltató">
                    <p className="imp-text">
                        A bankkártyás fizetést a Stripe Checkout felületén keresztül a Stripe
                        bonyolítja.
                    </p>
                    <DataList rows={PAYMENT} />
                </Card>

                <p className="hint imp-legal">
                    Az impresszum az elektronikus kereskedelmi szolgáltatások, valamint az
                    információs társadalommal összefüggő szolgáltatások egyes kérdéseiről szóló
                    2001. évi CVIII. törvény 4. §-a alapján készült.
                </p>
            </div>
        </main>
    );
}