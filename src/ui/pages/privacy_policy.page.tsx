import '../theme/privacy_policy.css';

const LEGAL_CONFIG = {
    siteName: 'MillionPixel Board',
    domain: 'https://pelda-pixel-oldal.hu',
    lastUpdated: '2026. december 4.',

    controller: {
        name: '[VÁLLALKOZÁS NEVE Kft. / EV NÉV]',
        form: '[Korlátolt Felelősségű Társaság / Egyéni vállalkozó]',
        address: '[Székhely irányítószám, város, utca, házszám]',
        taxNumber: '[Adószám: XXXXXXXX-X-XX]',
        registrationNumber: '[Cégjegyzékszám / EV nyilvántartási szám]',
        email: 'adatvedelem@pelda-pixel-oldal.hu',
    },

    hostingProvider: {
        name: '[Szervert üzemeltető partner neve / vállalkozása]',
        address: '[Szerver üzemeltetőjének székhelye / lakcíme]',
        serverLocation: 'Európai Unió (Magyarország)',
    },
} as const;

interface DataCategory {
    title: string;
    storedData: string;
    purpose: string;
    legalBasis: string;
    retention: string;
}

const DATA_CATEGORIES: readonly DataCategory[] = [
    {
        title: '1. Pixelterület foglalási és megjelenítési adatok (Saját adatbázis)',
        storedData:
            'Lefoglalt pixelterület koordinátái és mérete, a feltöltött/beillesztett kép vagy GIF fájl (és opcionális cél-URL), a vásárlás pontos időbélyege (datetime), valamint a tranzakcióhoz tartozó Stripe Checkout hivatkozás/azonosító.',
        purpose:
            'A megvásárolt pixelterület megjelenítése az 1 000 000 pixeles felületen, a foglalás egyediségének és időpontjának igazolása.',
        legalBasis: 'Szerződés teljesítése (GDPR 6. cikk (1) bek. b) pont).',
        retention: 'A pixelterület megjelenítésének időtartamáig, illetve a szolgáltatás fennállásáig.',
    },
    {
        title: '2. Online bankkártyás fizetési adatok (Stripe)',
        storedData:
            'Bankkártyaadatok, kártyabirtokos neve, fizetési azonosítók. Ezeket az adatokat kizárólag a Stripe kezeli; a saját rendszerünk bankkártyaadatot, nevet vagy számlázási címet nem tárol.',
        purpose: 'A pixelvásárlás ellenértékének biztonságos kiegyenlítése.',
        legalBasis: 'Szerződés teljesítése (GDPR 6. cikk (1) bek. b) pont).',
        retention: 'A Stripe saját adatkezelési szabályzata és a pénzügyi jogszabályok szerint.',
    },
    {
        title: '3. Számlázási és számviteli adatok',
        storedData:
            'A fizetés során a Stripe felületén megadott számlázási név, cím, adószám (vállalkozás esetén), e-mail-cím, valamint a vásárlás összege és időpontja.',
        purpose: 'Jogszabálynak megfelelő számviteli bizonylat (számla) kiállítása és megőrzése.',
        legalBasis:
            'Jogi kötelezettség teljesítése (GDPR 6. cikk (1) bek. c) pont, 2000. évi C. törvény a számvitelről 169. §).',
        retention: 'A számviteli törvény előírása alapján a kiállítástól számított 8 évig.',
    },
    {
        title: '4. Technikai szervernaplók és helyi tárolás (Local Storage)',
        storedData:
            'IP-cím, böngésző típusa, kérés időpontja (szerveroldali biztonsági napló), valamint a böngészőben tárolt felületi téma beállítás (világos/sötét mód). Marketing vagy követő sütiket (cookie-kat) nem használunk.',
        purpose:
            'A szerver informatikai biztonságának védelme, visszaélések megelőzése, valamint a felhasználói felület alapvető működésének biztosítása.',
        legalBasis:
            'Az adatkezelő jogos érdeke az informatikai rendszer védelméhez (GDPR 6. cikk (1) bek. f) pont).',
        retention: 'Szervernaplók esetén legfeljebb 30 nap; téma beállítás esetén a böngészőadatok törléséig.',
    },
] as const;

export default function PrivacyPolicyPage() {
    return (
        <main className="legal-page">
            <div className="legal-container">
                <header className="legal-header">
                    <div className="legal-title-group">
                        <h1 className="legal-title">Adatkezelési Tájékoztató</h1>
                        <div className="legal-meta">
                            <span className="chip">{LEGAL_CONFIG.siteName}</span>
                            <span className="chip">Hatályos: {LEGAL_CONFIG.lastUpdated}</span>
                            <span className="chip">GDPR (EU) 2016/679</span>
                        </div>
                    </div>
                </header>

                <div className="notice notice--ok legal-notice">
                    <span>
                        <strong>Adatminimalizálás elve:</strong> Az oldal saját adatbázisa nem tárol
                        bankkártyaadatokat, neveket vagy személyes profilokat – kizárólag a lefoglalt
                        pixelterületet, a feltöltött képet/GIF-et, a vásárlás időpontját és a Stripe
                        tranzakciós hivatkozást rögzíti.
                    </span>
                </div>

                <section className="legal-card">
                    <h2 className="legal-section-title">1. Az Adatkezelő adatai</h2>
                    <p className="legal-text">
                        A <strong>{LEGAL_CONFIG.siteName}</strong> ({LEGAL_CONFIG.domain}) felületén
                        megvalósuló pixelterület-értékesítéssel és számlázással összefüggő adatkezelésért az
                        alábbi gazdálkodó szervezet felel:
                    </p>

                    <div className="legal-kv-grid">
                        <div className="legal-kv-item">
                            <span className="legal-kv-label">Adatkezelő neve</span>
                            <span className="legal-kv-value">{LEGAL_CONFIG.controller.name}</span>
                        </div>
                        <div className="legal-kv-item">
                            <span className="legal-kv-label">Gazdálkodási forma</span>
                            <span className="legal-kv-value">{LEGAL_CONFIG.controller.form}</span>
                        </div>
                        <div className="legal-kv-item">
                            <span className="legal-kv-label">Székhely</span>
                            <span className="legal-kv-value">{LEGAL_CONFIG.controller.address}</span>
                        </div>
                        <div className="legal-kv-item">
                            <span className="legal-kv-label">Adószám / Nyilvántartási szám</span>
                            <span className="legal-kv-value">
                                {LEGAL_CONFIG.controller.taxNumber} · {LEGAL_CONFIG.controller.registrationNumber}
                            </span>
                        </div>
                        <div className="legal-kv-item">
                            <span className="legal-kv-label">Kapcsolattartási e-mail</span>
                            <span className="legal-kv-value">
                                <a href={`mailto:${LEGAL_CONFIG.controller.email}`} className="legal-link">
                                    {LEGAL_CONFIG.controller.email}
                                </a>
                            </span>
                        </div>
                    </div>
                </section>

                <section className="legal-card">
                    <h2 className="legal-section-title">
                        2. A kezelt adatok köre, célja, jogalapja és időtartama
                    </h2>
                    <p className="legal-text">
                        A szolgáltatás egy 1 000 000 pixelből álló digitális felületen biztosít
                        területfoglalást, ahol a felhasználók által kiválasztott képek vagy GIF-ek jelennek
                        meg. A fizetés közvetlenül a felületbe integrált <strong>Stripe</strong> rendszerén
                        keresztül történik.
                    </p>

                    <div className="legal-subcard-list">
                        {DATA_CATEGORIES.map((item) => (
                            <article key={item.title} className="legal-subcard">
                                <h3 className="legal-subcard-title">{item.title}</h3>
                                <p className="legal-subtext">
                                    <strong>Kezelt adatok:</strong> {item.storedData}
                                </p>
                                <p className="legal-subtext">
                                    <strong>Adatkezelés célja:</strong> {item.purpose}
                                </p>
                                <p className="legal-subtext">
                                    <strong>Jogalap:</strong> {item.legalBasis}
                                </p>
                                <p className="legal-subtext">
                                    <strong>Megőrzési idő:</strong> {item.retention}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="legal-card">
                    <h2 className="legal-section-title">3. Infrastruktúra, tárhely és adatfeldolgozók</h2>
                    <p className="legal-text">
                        A weboldal és a kiszolgáló háttérrendszer (backend és adatbázis) nem vesz igénybe
                        külső, harmadik feles felhőalapú szolgáltatókat (pl. AWS, Google Cloud); az
                        üzemeltetés dedikált fizikai szerveren történik.
                    </p>

                    <div className="legal-subcard-list">
                        <div className="legal-subcard">
                            <h3 className="legal-subcard-title">
                                Szerver- és tárhely-üzemeltetés (Adatfeldolgozó)
                            </h3>
                            <p className="legal-subtext">
                                <strong>Üzemeltető:</strong> {LEGAL_CONFIG.hostingProvider.name} (
                                {LEGAL_CONFIG.hostingProvider.address})
                            </p>
                            <p className="legal-subtext">
                                <strong>Szerver lokációja:</strong> {LEGAL_CONFIG.hostingProvider.serverLocation}
                            </p>
                            <p className="legal-subtext">
                                <strong>Feladata:</strong> A weboldal, a backend alkalmazás és a pixeladatbázis
                                fizikai kiszolgálása és rendelkezésre állásának biztosítása.
                            </p>
                        </div>

                        <div className="legal-subcard">
                            <h3 className="legal-subcard-title">Online fizetési szolgáltató (Stripe)</h3>
                            <p className="legal-subtext">
                                <strong>Szolgáltató:</strong> Stripe Payments Europe, Limited (1 Grand Canal Street
                                Lower, Grand Canal Dock, Dublin, D02 H210, Írország).
                            </p>
                            <p className="legal-subtext">
                                <strong>Feladata:</strong> A bankkártyás fizetések lebonyolítása a Stripe Checkout
                                felületén. A kártyaadatok kizárólag a Stripe PCI-DSS tanúsított rendszerében
                                kerülnek feldolgozásra. További részletek:{' '}
                                <a
                                    href="https://stripe.com/privacy"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="legal-link"
                                >
                                    stripe.com/privacy
                                </a>
                                .
                            </p>
                        </div>
                    </div>
                </section>

                <section className="legal-card">
                    <h2 className="legal-section-title">
                        4. A feltöltött képekre és GIF-ekre vonatkozó szabályok
                    </h2>
                    <p className="legal-text">
                        A vásárló felelőssége, hogy a lefoglalt pixelterületre feltöltött kép vagy GIF ne
                        tartalmazzon harmadik személyek hozzájárulása nélkül közzétett személyes adatot (pl.
                        arcképet, telefonszámot, lakcímet), és ne sértsen szerzői vagy személyiségi jogokat.
                        Jogsértő tartalom észlelése esetén az Adatkezelő jogosult a tartalom eltávolítására.
                    </p>
                </section>

                <section className="legal-card">
                    <h2 className="legal-section-title">
                        5. Az érintettek jogai és jogorvoslati lehetőségek
                    </h2>
                    <p className="legal-text">
                        Az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR) alapján Önt az alábbi
                        jogok illetik meg személyes adatai kezelésével kapcsolatban:
                    </p>
                    <ul className="legal-list">
                        <li>
                            <strong>Hozzáféréshez való jog:</strong> tájékoztatást kérhet arról, hogy milyen
                            személyes adatait kezeljük (pl. kiállított számlaadatok, Stripe tranzakciós
                            azonosító).
                        </li>
                        <li>
                            <strong>Helyesbítéshez való jog:</strong> kérheti a pontatlan számlázási adatok
                            javítását a számviteli jogszabályok keretein belül.
                        </li>
                        <li>
                            <strong>Törléshez való jog („elfeledtetéshez való jog”):</strong> kérheti adatai
                            törlését, amennyiben azok kezelésére már nincs szükség (kivéve a számviteli törvény
                            által kötelezően megőrzendő számlaadatokat).
                        </li>
                        <li>
                            <strong>Adatkezelés korlátozásához és tiltakozáshoz való jog:</strong> a jogos
                            érdeken alapuló adatkezelés (pl. biztonsági szervernaplók) ellen tiltakozhat.
                        </li>
                    </ul>

                    <div className="notice legal-notice">
                        <span>
                            <strong>Jogorvoslat / Panasztétel:</strong> Megkeresését a{' '}
                            <a href={`mailto:${LEGAL_CONFIG.controller.email}`} className="legal-link">
                                {LEGAL_CONFIG.controller.email}
                            </a>{' '}
                            címen fogadjuk. Emellett panasszal fordulhat a{' '}
                            <strong>Nemzeti Adatvédelmi és Információszabadság Hatósághoz (NAIH)</strong> (1055
                            Budapest, Falk Miksa utca 9-11., web:{' '}
                            <a
                                href="https://www.naih.hu"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="legal-link"
                            >
                                www.naih.hu
                            </a>
                            ), vagy bírósághoz fordulhat.
                        </span>
                    </div>
                </section>
            </div>
        </main>
    );
};
