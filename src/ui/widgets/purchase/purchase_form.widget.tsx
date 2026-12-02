import { useRead, useSelect } from "ctrl-state";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { MAX_IMAGE_MB, PRICE } from "../../../utils/constants";
import { InfoIcon } from "../../../assets/icons";
import ImageDropzone from "./image_dropzone.widget";
import "../../theme/purchase/purchase_form.widget.css";

export default function PurchaseForm() {
    const purchase = useRead(PurchaseController);

    const hasFile = useSelect(PurchaseController, (s) => s.hasFile);
    const fileName = useSelect(PurchaseController, (s) => s.fileName);
    const fileSizeKb = useSelect(PurchaseController, (s) => s.fileSizeKb);
    const previewUrl = useSelect(PurchaseController, (s) => s.previewUrl);
    const previewWidth = useSelect(PurchaseController, (s) => s.previewWidth);
    const previewHeight = useSelect(PurchaseController, (s) => s.previewHeight);
    const problemMessage = useSelect(PurchaseController, (s) => s.problemMessage);
    const errorMessage = useSelect(PurchaseController, (s) => s.errorMessage);
    const width = useSelect(PurchaseController, (s) => s.width);
    const height = useSelect(PurchaseController, (s) => s.height);
    const areaText = useSelect(PurchaseController, (s) => s.areaText);
    const totalText = useSelect(PurchaseController, (s) => s.totalText);
    const expiresAtText = useSelect(PurchaseController, (s) => s.expiresAtText);
    const acceptedTerms = useSelect(PurchaseController, (s) => s.acceptedTerms);
    const canSubmit = useSelect(PurchaseController, (s) => s.canSubmit);
    const paying = useSelect(PurchaseController, (s) => s.paying);

    //const close = () => purchase.close();

    return (
        <div className="purchase-form">
            <section className="purchase-form__section">
                <h3 className="purchase-form__title">Kép vagy GIF</h3>

                <ImageDropzone />

                {hasFile && (
                    <span className="chip" title={fileName}>
                        {fileName} · {fileSizeKb} KB
                    </span>
                )}
                {problemMessage && <span className="text-error">{problemMessage}</span>}
                <span className="hint">
                    PNG, JPG, GIF vagy WebP, legfeljebb {MAX_IMAGE_MB} MB. A kép a kijelölés méretére vágódik.
                </span>

                <span className="hint purchase-form__preview-label">Előnézet</span>
                <div className="purchase-form__preview-wrap">
                    <div
                        className="purchase-form__preview"
                        style={{ width: previewWidth, height: previewHeight }}
                    >
                        {previewUrl ? (
                            <img className="purchase-form__preview-img" src={previewUrl} alt="" />
                        ) : (
                            "Nincs kép"
                        )}
                    </div>
                </div>
            </section>

            <section className="purchase-form__section">
                <h3 className="purchase-form__title">Összegzés</h3>
                <div className="purchase-form__row">
                    <span>Terület</span>
                    <span>
                        {width} × {height} px
                    </span>
                </div>
                <div className="purchase-form__row">
                    <span>Egységár</span>
                    <span>{PRICE} Ft / px</span>
                </div>
                <div className="purchase-form__row purchase-form__row--total">
                    <span>
                        {areaText} px × {PRICE} Ft
                    </span>
                    <span>{totalText} Ft</span>
                </div>
            </section>

            <section className="purchase-form__section">
                <h3 className="purchase-form__title">Fizetés</h3>
                <div className="notice notice--busy notice--roomy">
                    <InfoIcon size={20} />
                    <span>
                        A fizetés a Stripe biztonságos oldalán történik (kártya, Google Pay, Apple Pay).
                    </span>
                </div>

                <label className="purchase-form__terms">
                    <input
                        type="checkbox"
                        className="purchase-form__checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => purchase.setAcceptedTerms(e.target.checked)}
                    />
                    <span>
                        Elolvastam és elfogadom az{" "}
                        és az{" "}
                        , és kifejezetten kérem a digitális teljesítés azonnali megkezdését (tudomásul véve,
                        hogy ezzel elveszítem a 14 napos elállási jogomat).
                    </span>
                </label>

                {errorMessage && <span className="text-error">{errorMessage}</span>}
                <button
                    className="btn btn-filled btn-lg"
                    disabled={!canSubmit}
                    onClick={() => purchase.confirm()}
                >
                    {paying ? "Átirányítás a fizetéshez…" : `Megvásárlom · ${totalText} Ft`}
                </button>
                {expiresAtText && (
                    <span className="hint">A foglalásod {expiresAtText}-ig érvényes.</span>
                )}
            </section>
        </div>
    );
}
