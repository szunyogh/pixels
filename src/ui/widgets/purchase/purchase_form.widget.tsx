import { useRead, useSelect } from "ctrl-state";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { MAX_IMAGE_MB, PRICE } from "../../../utils/constants";
import { InfoIcon } from "../../../assets/icons";
import ImageDropzone from "./image_dropzone.widget";
import "../../theme/purchase/purchase_form.widget.css";
import { Trans, useTranslation } from "react-i18next";
import { NavLink } from "react-router";

export default function PurchaseForm() {
    const { t } = useTranslation();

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
                <h3 className="purchase-form__title">{t("purchase.imageTitle")}</h3>

                <ImageDropzone />

                {hasFile && (
                    <span className="chip" title={fileName}>
                        {fileName} · {fileSizeKb} KB
                    </span>
                )}
                {problemMessage && (
                    <span className="text-error">{t(problemMessage, { max: MAX_IMAGE_MB })}</span>
                )}
                <span className="hint">{t("purchase.hint", { max: MAX_IMAGE_MB })}</span>

                <span className="hint purchase-form__preview-label">{t("purchase.previewLabel")}</span>
                <div className="purchase-form__preview-wrap">
                    <div className="purchase-form__preview" style={{ width: previewWidth, height: previewHeight }}>
                        {previewUrl ? (
                            <img className="purchase-form__preview-img" src={previewUrl} alt="" />
                        ) : (
                            t("purchase.noImage")
                        )}
                    </div>
                </div>
            </section>

            <section className="purchase-form__section">
                <h3 className="purchase-form__title">{t("purchase.summaryTitle")}</h3>
                <div className="purchase-form__row">
                    <span>{t("purchase.area")}</span>
                    <span>{width} × {height} px</span>
                </div>
                <div className="purchase-form__row">
                    <span>{t("purchase.unitPrice")}</span>
                    <span>{t("purchase.unitPriceValue", { price: PRICE })}</span>
                </div>
                <div className="purchase-form__row purchase-form__row--total">
                    <span>{t("purchase.totalLine", { area: areaText, price: PRICE })}</span>
                    <span>{t("common.amount", { value: totalText })}</span>
                </div>
            </section>

            <section className="purchase-form__section">
                <h3 className="purchase-form__title">{t("purchase.paymentTitle")}</h3>
                <div className="notice notice--busy notice--roomy">
                    <InfoIcon size={20} />
                    <span>{t("purchase.stripeNotice")}</span>
                </div>

                <label className="purchase-form__terms">
                    <input
                        type="checkbox"
                        className="purchase-form__checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => purchase.setAcceptedTerms(e.target.checked)}
                    />
                    <span>
                        <Trans
                            i18nKey="purchase.terms"
                            components={{
                                terms: <NavLink to="/aszf" target="_blank" />,
                                privacy: <NavLink to="/adatvedelem" target="_blank" />,
                            }}
                        />
                    </span>
                </label>

                {errorMessage && (
                    <span className="text-error">{t(errorMessage)}</span>
                )}
                <button className="btn btn-filled btn-lg" disabled={!canSubmit} onClick={() => purchase.confirm()}>
                    {paying ? t("purchase.redirecting") : t("purchase.buy", { total: totalText })}
                </button>
                {expiresAtText && <span className="hint">{t("purchase.reservedUntil", { time: expiresAtText })}</span>}
            </section>
        </div>
    );
}
