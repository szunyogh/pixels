import { StatelessComponent } from "ctrl-state";
import type { ReactNode } from "react";
import "../theme/terms_and_conditions.css";

type EntityType = "kft" | "ev";

interface ClauseContent {
    readonly text: ReactNode;
    readonly items?: readonly string[];
}

type Clause = string | ClauseContent;

interface Section {
    readonly id: string;
    readonly title: string;
    readonly clauses: readonly Clause[];
    readonly showProvider?: boolean;
}

const ENTITY_TYPE: EntityType = "kft";
const SITE_NAME = "[Weboldal neve]";
const UPDATED = "2026. 12. 04.";
const PRIVACY_PATH = "/privacy";

const PROVIDER = {
    name: "[cégnév / egyéni vállalkozó neve]",
    seat: "[székhely]",
    taxNumber: "[adószám]",
    regNumber: "[cégjegyzékszám / nyilvántartási szám]",
    email: "[e-mail-cím]",
    host: "[a szerver üzemeltetőjének neve és elérhetősége]",
    conciliation: "[a székhely szerint illetékes békéltető testület neve és címe]",
} as const;

const REG_LABEL: Readonly<Record<EntityType, string>> = {
    kft: "Cégjegyzékszám",
    ev: "Egyéni vállalkozói nyilvántartási szám",
};

const PROVIDER_ROWS: readonly (readonly [label: string, value: string])[] = [
    ["Szolgáltató (számlakibocsátó)", PROVIDER.name],
    ["Székhely", PROVIDER.seat],
    ["Adószám", PROVIDER.taxNumber],
    [REG_LABEL[ENTITY_TYPE], PROVIDER.regNumber],
    ["E-mail", PROVIDER.email],
    ["Tárhely (saját szerver)", PROVIDER.host],
    ["Fizetési szolgáltató", "Stripe Payments Europe, Ltd."],
];

const SECTIONS: readonly Section[] = [
    {
        id: "altalanos",
        title: "Általános rendelkezések",
        clauses: [
            `Jelen ÁSZF a(z) ${SITE_NAME} weboldalon (a továbbiakban: Weboldal) elérhető szolgáltatás igénybevételének feltételeit tartalmazza.`,
            "A Weboldal egy online pixeltábla: 1 000 000 pixelből (1000 × 1000 cella) álló felület, amelynek összefüggő területeit a Vásárló megvásárolhatja, és az általa feltöltött képet vagy GIF-et (a továbbiakban: Tartalom) jelenítheti meg rajta.",
            "Vásárló az a természetes vagy jogi személy, aki területet vásárol. Fogyasztó a szakmája, önálló foglalkozása vagy üzleti tevékenysége körén kívül eljáró Vásárló.",
            "A vásárlás előtt a Vásárló a jelölőnégyzet kipipálásával elfogadja jelen ÁSZF-et. A szerződés nyelve magyar, és a magyar jog az irányadó rá.",
        ],
    },
    { id: "szolgaltato", title: "Szolgáltatói adatok", showProvider: true, clauses: [] },
    {
        id: "vasarlas",
        title: "A vásárlás menete és a szerződés létrejötte",
        clauses: [
            "A Vásárló a táblán kijelöli a kívánt területet, feltölti a Tartalmat, majd a Weboldalba integrált Stripe fizetési oldalra (Checkout) kerül. A fizetés előtt a területet, a Tartalmat és az árat ellenőrizheti és módosíthatja.",
            "A kijelölt terület a vásárlási felületen jelzett ideig lefoglalt, ez idő alatt másnak nem adható el. A foglalás nem jelent szerződést, és fizetési kötelezettséggel nem jár.",
            "A szerződés a Stripe által visszaigazolt sikeres fizetéssel jön létre, ezt követően a Tartalom késedelem nélkül megjelenik a táblán. A szerződés elektronikus, nem minősül írásbeli szerződésnek, a Szolgáltató magatartási kódexre nem utal.",
            "Ha a fizetés sikertelen vagy megszakad, szerződés nem jön létre, a foglalás pedig lejár.",
            "Ha a fizetés a foglalás lejárta után érkezik be, és a területet időközben más foglalta le vagy vásárolta meg, a Szolgáltató a teljes összeget indokolatlan késedelem nélkül, legfeljebb 14 napon belül visszatéríti.",
        ],
    },
    {
        id: "ar",
        title: "Ár, fizetés és számlázás",
        clauses: [
            "Az ár a vásárlási felületen a kijelölt területhez megjelenített végösszeg, amely egyszeri díj. A fizetendő összeget és pénznemét a Stripe fizetési oldala is mutatja. Az ár bruttó, tartalmazza az áfát. Ha a Szolgáltató alanyi adómentes, a számla ezt feltünteti, és áfa nem kerül felszámításra.",
            "A fizetés kizárólag a Stripe rendszerén keresztül, az általa kínált fizetési módokkal történik. A bankkártya- és egyéb fizetési adatokat a Vásárló közvetlenül és kizárólag a Stripe-nak adja meg; ezekhez a Szolgáltató nem fér hozzá, és nem tárolja őket. A Stripe-ra annak saját feltételei és adatkezelési tájékoztatója vonatkoznak.",
            "Nyilvánvalóan hibás ár (pl. 0, vagy az adott terület árától nagyságrendileg eltérő összeg) esetén a Szolgáltató nem köteles a hibás áron teljesíteni. A már fizetett összeget visszatéríti, és felajánlhatja a helyes áron történő vásárlást.",
            `A Szolgáltató a vásárlásról elektronikus számlát állít ki, és a fizetés során megadott e-mail-címre küldi. A számlázáshoz szükséges adatokat (pl. név, számlázási cím, e-mail-cím) a Vásárló a Stripe fizetési oldalán adja meg. Ezeket a Szolgáltató kizárólag a számla kiállítása és a számviteli megőrzési kötelezettség teljesítése céljából kezeli. A Vásárló felel az adatok helyességéért.`,
        ],
    },
    {
        id: "tartalom",
        title: "A Tartalomra vonatkozó szabályok",
        clauses: [
            "A területen kizárólag kép vagy GIF jeleníthető meg, a feltöltési felületen megadott formátum- és méretkorlátok szerint.",
            "A Vásárló felel a Tartalomért. Kijelenti, hogy a Tartalom felhasználására jogosult, és az nem sérti harmadik személy jogát (pl. szerzői jog, személyiségi jog, védjegy). Ha a Tartalom személyt ábrázol, a Vásárló gondoskodik az érintett hozzájárulásáról.",
            {
                text: "Tilos olyan Tartalmat feltölteni, amely:",
                items: [
                    "jogszabályba ütközik, vagy jogszabályba ütköző magatartásra hív fel;",
                    "pornográf, kiskorúakra káros vagy szexuálisan explicit;",
                    "gyűlöletkeltő, erőszakot vagy hátrányos megkülönböztetést hirdet;",
                    "megtévesztő, csaló vagy kártékony (pl. adathalászatra, rosszindulatú kód terjesztésére alkalmas);",
                    "más személy személyes adatait jogosulatlanul teszi közzé.",
                ],
            },
            "A Vásárló a megjelenítés idejére ingyenes, nem kizárólagos felhasználási jogot ad a Szolgáltatónak a Tartalom Weboldalon való nyilvános megjelenítésére, ideértve a technikai másolást (tárolás, átméretezés, előnézet). A Tartalomhoz fűződő jogok a Vásárlónál maradnak.",
            `A Szolgáltató a Tartalmat előzetesen nem ellenőrzi. Jogsértésről szóló értesítés vagy saját észlelés esetén a Tartalmat eltávolíthatja vagy elrejtheti. Ha ez a Vásárló szerződésszegése miatt történik, a díj nem jár vissza; egyébként a Szolgáltató a díjat visszatéríti. Jogsértés bejelentése: ${PROVIDER.email}.`,
        ],
    },
    {
        id: "megjelenites",
        title: "A terület megjelenítése",
        clauses: [
            "A Szolgáltató a megvásárolt területet és a Tartalmat a Weboldal működésének idejére, nyilvánosan jeleníti meg. Egy pixel egyszerre csak egy Vásárlóhoz tartozhat.",
            "A Szolgáltató nem vállal garanciát a Weboldal látogatottságára, a Tartalom megtekintéseinek számára és üzleti eredményre.",
            "A Szolgáltató fenntartja a jogot a Weboldal megszüntetésére; erről a Weboldalon előre, észszerű időben tájékoztat. A Fogyasztót megillető kötelező jogszabályi igények ettől függetlenül fennmaradnak.",
        ],
    },
    {
        id: "allas",
        title: "Elállás és felmondás",
        clauses: [
            `A Fogyasztót a szerződéskötéstől (a sikeres fizetéstől) számított 14 napon belül indokolás nélküli elállási, illetve felmondási jog illeti meg. A nyilatkozatot egyértelműen, e-mailben kell elküldeni a Szolgáltatónak (${PROVIDER.email}); a határidő megtartott, ha a nyilatkozatot a határidő lejárta előtt elküldik.`,
            "Ha a Fogyasztó a fizetés előtt külön jelölőnégyzettel kifejezetten kéri, hogy a Tartalom megjelenítése a 14 napos határidő lejárta előtt megkezdődjön, tudomásul veszi, hogy felmondás esetén a felmondásig arányosan teljesített szolgáltatás díját meg kell fizetnie, a szolgáltatás teljes teljesítése után pedig elveszíti az elállási jogát.",
            "Elállás vagy felmondás esetén a Szolgáltató az ellenértéket (felmondásnál az arányos díjat levonva) a nyilatkozat beérkezésétől számított 14 napon belül, az eredeti fizetési móddal, a Stripe-on keresztül téríti vissza. A Tartalom ekkor lekerül a tábláról, a terület pedig újra megvásárolható.",
            "A nem Fogyasztónak minősülő Vásárlót (pl. vállalkozást) elállási és felmondási jog nem illeti meg.",
        ],
    },
    {
        id: "felelosseg",
        title: "Szavatosság és felelősség",
        clauses: [
            "Hibás teljesítés esetén (pl. a kifizetett terület vagy a Tartalom nem jelenik meg a szerződésnek megfelelően) a Vásárló kellékszavatossági igényt érvényesíthet a Ptk. szerint, Fogyasztó esetén a 373/2021. (VI. 30.) Korm. rendelet szerint is: kérheti a hiba kijavítását, árleszállítást, vagy elállhat a szerződéstől.",
            "A hibát a Vásárló a Szolgáltató e-mail-címén jelezheti. Fogyasztó esetén a felfedezéstől számított két hónapon belül közölt hiba késedelem nélkül közöltnek minősül.",
            "A Szolgáltató törekszik a Weboldal folyamatos elérhetőségére, de az a Szolgáltató megbízottja által üzemeltetett saját szerveren fut, ezért karbantartás, hálózati vagy hardverhiba miatt átmenetileg elérhetetlen lehet. Az ebből eredő, a Szolgáltatónak fel nem róható károkért a Szolgáltató nem felel.",
            "A Szolgáltató nem felel a Stripe működéséért, más Vásárlók Tartalmáért, valamint a Vásárló saját Tartalmából eredő harmadik személyi igényekért.",
            "Vállalkozás Vásárlóval szemben a kártérítési felelősség a fizetett díj mértékéig korlátozott, kivéve a szándékos károkozást és az emberi életben, testi épségben vagy egészségben okozott kárt. Fogyasztóval szemben a felelősség jogszabály szerint nem zárható ki és nem korlátozható.",
        ],
    },
    {
        id: "adatok",
        title: "Adatkezelés",
        clauses: [
            "A Weboldal saját adatbázisa kizárólag ezeket tárolja: a lefoglalt vagy megvásárolt terület, a feltöltött kép vagy GIF, a vásárláshoz tartozó Stripe fizetési (Checkout) hivatkozás, valamint a vásárlás időpontja. Nevet, bankkártya- vagy más fizetési adatot a Weboldal nem tárol.",
            "A fizetési és számlázási adatokat a Stripe kezeli; a számla kiállításához szükséges adatok a Stripe-on keresztül jutnak el a Szolgáltatóhoz (lásd 4. pont). A Weboldal és adatbázisa nem felhőszolgáltatáson, hanem a Szolgáltató megbízottja által üzemeltetett saját szerveren fut.",
            {
                text: (
                    <>
                        A feltöltött Tartalom nyilvános. A részletes szabályokat az{" "}
                        <a href={PRIVACY_PATH}>Adatkezelési tájékoztató</a> tartalmazza.
                    </>
                ),
            },
        ],
    },
    {
        id: "panasz",
        title: "Panaszkezelés és jogérvényesítés",
        clauses: [
            `A Vásárló panaszát a ${PROVIDER.email} címen vagy a Szolgáltató székhelyére küldött levélben jelezheti. A Szolgáltató a panaszt legfeljebb 30 napon belül írásban megválaszolja; elutasítás esetén indokol, és tájékoztat a további jogorvoslati lehetőségekről.`,
            `A Fogyasztó a lakóhelye vagy tartózkodási helye szerint illetékes békéltető testülethez fordulhat (elérhetőségek: bekeltetes.hu). A Szolgáltató székhelye szerint illetékes testület: ${PROVIDER.conciliation}. A Szolgáltatót a békéltető testületi eljárásban együttműködési kötelezettség terheli.`,
            "A Fogyasztó a lakóhelye szerint illetékes kormányhivatalhoz, mint fogyasztóvédelmi hatósághoz is fordulhat (kormanyhivatal.hu).",
            "A felek a vitát elsősorban peren kívül, egyeztetéssel igyekeznek rendezni. Ennek eredménytelensége esetén a Fogyasztó a jogszabály szerint illetékes bíróság előtt, a vállalkozás Vásárló a Szolgáltató székhelye szerint illetékes bíróság előtt érvényesítheti az igényét.",
        ],
    },
    {
        id: "zaro",
        title: "Záró rendelkezések",
        clauses: [
            "A Szolgáltató az ÁSZF-et egyoldalúan módosíthatja; a módosítást a hatálybalépés előtt legalább 15 nappal közzéteszi a Weboldalon. A már létrejött szerződésekre a vásárláskor hatályos ÁSZF az irányadó.",
            "Ha az ÁSZF valamely rendelkezése érvénytelen, az a többi rendelkezés érvényességét nem érinti.",
            "Az ÁSZF-ben nem szabályozott kérdésekre a magyar jog, különösen a Ptk., az elektronikus kereskedelmi szolgáltatásokról szóló 2001. évi CVIII. törvény, a fogyasztóvédelemről szóló 1997. évi CLV. törvény, a 45/2014. (II. 26.) Korm. rendelet és a GDPR rendelkezései az irányadók.",
        ],
    },
];

export default class TermsAndConditionsPage extends StatelessComponent {
    override build() {
        return (
            <div className="tac">
                <div className="tac__inner">
                    <TableOfContents />

                    <main className="tac__main">
                        <h1>Általános Szerződési Feltételek</h1>
                        <p className="hint">Hatályos: {UPDATED}-től</p>

                        <p className="notice notice--ok">
                            A bankkártya- és fizetési adatokat kizárólag a Stripe kezeli. A Weboldal ezeket nem látja és nem tárolja.
                        </p>

                        {SECTIONS.map((section, index) => (
                            <TermsSection key={section.id} section={section} sectionNumber={index + 1} />
                        ))}

                        <div className="tac__actions">
                            <button type="button" className="btn btn-outlined" onClick={() => window.print()}>
                                Nyomtatás / mentés PDF-ként
                            </button>
                        </div>
                    </main>
                </div>
            </div>
        );
    }
}

class TableOfContents extends StatelessComponent {
    override build() {
        return (
            <details className="tac__toc" open>
                <summary>Tartalom</summary>
                <nav aria-label="Tartalomjegyzék">
                    <ol>
                        {SECTIONS.map(({ id, title }) => (
                            <li key={id}>
                                <a href={`#${id}`}>{title}</a>
                            </li>
                        ))}
                    </ol>
                </nav>
            </details>
        );
    }
}

class ProviderDetails extends StatelessComponent {
    override build() {
        return (
            <dl className="tac__provider">
                {PROVIDER_ROWS.map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        );
    }
}

interface TermsSectionProps {
    readonly section: Section;
    readonly sectionNumber: number;
}

class TermsSection extends StatelessComponent<TermsSectionProps> {
    override build() {
        const { section, sectionNumber } = this.props;
        const { id, title, showProvider, clauses } = section;
        const headingId = `${id}-h`;

        return (
            <section id={id} className="tac__section" aria-labelledby={headingId}>
                <h2 id={headingId}>
                    {sectionNumber}. {title}
                </h2>

                {showProvider && <ProviderDetails />}

                {clauses.length > 0 && (
                    <ol className="tac__clauses">
                        {clauses.map((clause, index) => {
                            const number = `${sectionNumber}.${index + 1}.`;
                            return <TermsClause key={number} number={number} clause={clause} />;
                        })}
                    </ol>
                )}
            </section>
        );
    }
}

interface TermsClauseProps {
    readonly number: string;
    readonly clause: Clause;
}

class TermsClause extends StatelessComponent<TermsClauseProps> {
    override build() {
        const { number, clause } = this.props;
        const { text, items }: ClauseContent = typeof clause === "string" ? { text: clause } : clause;

        return (
            <li>
                <span className="tac__num">{number}</span>
                <div>
                    <p>{text}</p>
                    {items && items.length > 0 && (
                        <ul>
                            {items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </li>
        );
    }
}
