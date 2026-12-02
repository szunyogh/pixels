import { MAX_IMAGE_MB } from "../utils/constants";

/**
 * A jogi oldalak (impresszum, ÁSZF, adatkezelési tájékoztató) adatai.
 * A [szögletes zárójeles] értékeket élesítés előtt ki kell tölteni.
 */
export const LEGAL_INFO = {
    serviceName: "Pixels",
    domain: "[https://pelda.hu]",
    /** ISO dátum; a megjelenítést a nyelv szerint formázzuk. */
    effectiveDate: "2026-11-16",

    // Szolgáltató – Ekertv. 4. §
    provider: {
        name: "[Vállalkozás hivatalos neve / Egyéni vállalkozó neve]",
        registeredOffice: "[Irányítószám, Város, Utca, házszám]",
        mailingAddress: "[Levelezési cím, ha eltér a székhelytől]",
        registrationAuthority: "[Nyilvántartó hatóság, pl. cégbíróság]",
        registrationNumber: "[Cégjegyzékszám / nyilvántartási szám]",
        taxNumber: "[Adószám]",
        /** Csak kamarai tagság esetén szükséges; egyébként az impresszumban törölhető. */
        chamberMembership: "[Illetékes kamara neve]",
        email: "[info@pelda.hu]",
        phone: "[+36 XX XXX XXXX]",
        /** DSA 11–12. cikk: kapcsolattartási pont hatóságoknak és felhasználóknak, jogsértő tartalom bejelentése (16. cikk). */
        dsaContactEmail: "[legal@pelda.hu]",
    },

    // Tárhelyszolgáltató – Ekertv. 4. §: név, székhely, e-mail
    hostingProvider: {
        name: "[Tárhelyszolgáltató neve]",
        address: "[Tárhelyszolgáltató székhelye]",
        email: "[Tárhelyszolgáltató e-mail címe]",
    },

    // Adatfeldolgozók / címzettek az adatkezelési tájékoztatóban
    paymentProvider: { name: "Stripe Payments Europe, Limited" },
    invoicingProvider: { name: "[Számlázóprogram üzemeltetője]" },

    // 45/2014. (II. 26.) Korm. rendelet 11. §: a békéltető testület neve és székhelyének postai címe
    conciliationBoard: {
        name: "[A Szolgáltató székhelye szerint illetékes békéltető testület neve]",
        postalAddress: "[A békéltető testület székhelyének postai címe]",
    },

    // Szolgáltatás-specifikus paraméterek (a szerverrel egyezniük kell)
    serviceTerms: {
        maxImageSizeMb: MAX_IMAGE_MB,
        reservationTimeoutMinutes: 10,
        displayGuaranteeYears: 5,
    },
} as const;
