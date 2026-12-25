import { StatelessComponent } from "ctrl-state";
import "../theme/imprint.css";

interface ImprintRow {
    readonly label: string;
    readonly value: string;
    readonly type?: "email" | "url";
}

interface ImprintSection {
    readonly id: string;
    readonly title: string;
    readonly description?: string;
    readonly rows: readonly ImprintRow[];
}

const LAST_UPDATED = "2026. december 4.";

const SECTIONS: readonly ImprintSection[] = [
    {
        id: "szolgaltato",
        title: "Szolgáltató adatai",
        rows: [
            { label: "Szolgáltató neve", value: "[Cégnév Kft. / Név e.v.]" },
            { label: "Székhely", value: "[Irányítószám Város, Utca Házszám]" },
            { label: "Adószám", value: "[00000000-0-00]" },
            { label: "E-mail", value: "[kapcsolat@oldal-cime.hu]", type: "email" },
            { label: "Weboldal címe", value: "[https://oldal-cime.hu]", type: "url" },
        ],
    },
    {
        id: "tarhely",
        title: "Tárhelyszolgáltató adatai",
        rows: [
            { label: "Tárhelyszolgáltató neve", value: "[Név / cégnév]" },
            { label: "Tárhelyszolgáltató címe", value: "[Irányítószám Város, Utca Házszám]" },
        ],
    },
    {
        id: "fizetes",
        title: "Fizetési szolgáltató",
        description: "A bankkártyás fizetést a Stripe Checkout felületén keresztül a Stripe bonyolítja.",
        rows: [
            { label: "Fizetési szolgáltató", value: "Stripe Payments Europe, Limited" },
            { label: "Cím", value: "One Wilton Park, Wilton Place, Dublin 2, D02 FX04, Írország" },
        ],
    },
];

function isPlaceholder(value: string): boolean {
    return value.includes("[");
}

const HAS_PLACEHOLDERS = SECTIONS.some(({ rows }) =>
    rows.some(({ value }) => isPlaceholder(value)),
);

export default class ImprintPage extends StatelessComponent {
    override build() {
        return (
            <main className="imp-page">
                <div className="imp-wrap">
                    <header className="imp-header">
                        <h1>Impresszum</h1>
                        <div className="imp-meta">
                            <span className="chip">Frissítve: {LAST_UPDATED}</span>
                        </div>
                    </header>

                    {HAS_PLACEHOLDERS && (
                        <div className="notice notice--error imp-notice" role="alert">
                            <span aria-hidden="true">⚠</span>
                            <span>
                                Az impresszum még kitöltetlen adatokat tartalmaz. Közzététel előtt
                                pótold a narancssárga, [szögletes zárójeles] mezőket.
                            </span>
                        </div>
                    )}

                    {SECTIONS.map((section) => (
                        <ImprintCard key={section.id} section={section} />
                    ))}

                    <p className="hint imp-legal">
                        Az impresszum az elektronikus kereskedelmi szolgáltatások, valamint az
                        információs társadalommal összefüggő szolgáltatások egyes kérdéseiről szóló
                        2001. évi CVIII. törvény 4. §-a alapján készült.
                    </p>
                </div>
            </main>
        );
    }
}

class ImprintCard extends StatelessComponent<{ section: ImprintSection }> {
    override build() {
        const { id, title, description, rows } = this.props.section;

        return (
            <section className="imp-card" aria-labelledby={id}>
                <h2 id={id}>{title}</h2>
                {description && <p className="imp-text">{description}</p>}

                <dl className="imp-dl">
                    {rows.map((row) => (
                        <div className="imp-row" key={row.label}>
                            <dt>{row.label}</dt>
                            <dd>
                                <ImprintValue row={row} />
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>
        );
    }
}

class ImprintValue extends StatelessComponent<{ row: ImprintRow }> {
    override build() {
        const { value, type } = this.props.row;

        if (isPlaceholder(value)) {
            return <span className="imp-ph">{value}</span>;
        }

        if (type === "email") {
            return <a href={`mailto:${value}`}>{value}</a>;
        }

        if (type === "url") {
            return (
                <a href={value} target="_blank" rel="noopener noreferrer">
                    {value}
                </a>
            );
        }

        return value;
    }
}
