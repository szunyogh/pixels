import { ConsumerComponent, StatelessComponent, type ComponentRef } from "ctrl-state";
import { Trans, Translation } from "react-i18next";
import { NavLink } from "react-router";
import { InfoIcon } from "../../../assets/icons";
import { purchaseController } from "../../../controllers/purchase/purchase.controller";
import { MAX_IMAGE_MB, PRICE } from "../../../utils/constants";
import ImageDropzone from "./image_dropzone.widget";
import "../../theme/purchase/purchase_form.widget.css";

export default class PurchaseForm extends StatelessComponent {
    override build() {
        return (
            <div className="purchase-form">
                <section className="purchase-form__section">
                    <Translation>
                        {(t) => <h3 className="purchase-form__title">{t("purchase.imageTitle")}</h3>}
                    </Translation>
                    <ImageDropzone />
                    <ImageDetails />
                </section>
                <PurchaseSummary />
                <PaymentSection />
            </div>
        );
    }
}

class ImageDetails extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const hasFile = ref.watch(purchaseController.select((s) => s.hasFile));
        const fileName = ref.watch(purchaseController.select((s) => s.fileName));
        const fileSizeKb = ref.watch(purchaseController.select((s) => s.fileSizeKb));
        const previewUrl = ref.watch(purchaseController.select((s) => s.previewUrl));
        const width = ref.watch(purchaseController.select((s) => s.previewWidth));
        const height = ref.watch(purchaseController.select((s) => s.previewHeight));
        const problem = ref.watch(purchaseController.select((s) => s.problemMessage));

        return (
            <Translation>
                {(t) => (
                    <>
                        {hasFile && (
                            <span className="chip" title={fileName ?? undefined}>
                                {fileName} · {fileSizeKb} KB
                            </span>
                        )}
                        {problem && (
                            <span className="text-error" role="alert">
                                {t(problem, { max: MAX_IMAGE_MB })}
                            </span>
                        )}
                        <span className="hint">{t("purchase.hint", { max: MAX_IMAGE_MB })}</span>
                        <span className="hint purchase-form__preview-label">{t("purchase.previewLabel")}</span>
                        <div className="purchase-form__preview-wrap">
                            <div className="purchase-form__preview" style={{ width, height }}>
                                {previewUrl ? (
                                    <img className="purchase-form__preview-img" src={previewUrl} alt="" />
                                ) : (
                                    t("purchase.noImage")
                                )}
                            </div>
                        </div>
                    </>
                )}
            </Translation>
        );
    }
}

class PurchaseSummary extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const width = ref.watch(purchaseController.select((s) => s.width));
        const height = ref.watch(purchaseController.select((s) => s.height));
        const area = ref.watch(purchaseController.select((s) => s.areaText));
        const total = ref.watch(purchaseController.select((s) => s.totalText));

        return (
            <Translation>
                {(t) => (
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
                            <span>{t("purchase.totalLine", { area, price: PRICE })}</span>
                            <span>{t("common.amount", { value: total })}</span>
                        </div>
                    </section>
                )}
            </Translation>
        );
    }
}

class PaymentSection extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const accepted = ref.watch(purchaseController.select((s) => s.acceptedTerms));
        const canSubmit = ref.watch(purchaseController.select((s) => s.canSubmit));
        const paying = ref.watch(purchaseController.select((s) => s.paying));
        const total = ref.watch(purchaseController.select((s) => s.totalText));
        const expiresAt = ref.watch(purchaseController.select((s) => s.expiresAtText));

        return (
            <Translation>
                {(t) => (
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
                                checked={accepted}
                                disabled={paying}
                                onChange={(event) =>
                                    ref.read(purchaseController).setAcceptedTerms(event.currentTarget.checked)
                                }
                            />
                            <span>
                                <Trans
                                    i18nKey="purchase.terms"
                                    components={{
                                        terms: <NavLink to="/aszf" target="_blank" rel="noopener noreferrer" />,
                                        privacy: <NavLink to="/adatvedelem" target="_blank" rel="noopener noreferrer" />,
                                    }}
                                />
                            </span>
                        </label>
                        <button
                            type="button"
                            className="btn btn-filled btn-lg"
                            disabled={!canSubmit || paying}
                            onClick={() => void ref.read(purchaseController).confirm()}
                        >
                            {paying ? t("purchase.redirecting") : t("purchase.buy", { total })}
                        </button>
                        {expiresAt && (
                            <span className="hint">{t("purchase.reservedUntil", { time: expiresAt })}</span>
                        )}
                    </section>
                )}
            </Translation>
        );
    }
}
