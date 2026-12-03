import { useRead, useSelect } from "ctrl-state";
import { useTranslation } from "react-i18next";
import { InfoIcon, SuccessIcon, WarningIcon } from "../../assets/icons";
import { GRID, MIN_PRICE, PRICE, SIDE_UNIT } from "../../utils/constants";
import { formatNumber } from "../../utils/format";
import { Geometry } from "../../utils/geometry";
import { BoardController } from "../../controllers/board/board.controller";
import { StatusTone } from "../../controllers/board/board.state";
import LanguageSwitcher from "./language_switcher.widget";
import "../theme/header.widget.css";
import { ThemeToggle } from "./theme_toggle";

function StatusIcon({ tone }: { tone: StatusTone }) {
    if (tone === StatusTone.Error) return <WarningIcon color="currentColor" />;
    if (tone === StatusTone.Ok) return <SuccessIcon color="currentColor" />;
    return <InfoIcon color="currentColor" />;
}

export default function Header() {
    const { t } = useTranslation();
    const controller = useRead(BoardController);
    const sel = useSelect(BoardController, (s) => s.sel);
    const status = useSelect(BoardController, (s) => s.status);
    const message = useSelect(BoardController, (s) => s.message);
    const canBuy = useSelect(BoardController, (s) => s.canBuy);

    return (
        <header className="header">
            <div className="header__row header__row--info">
                <strong className="header__title">Pixels</strong>
                <span>
                    {t("header.info", {
                        total: formatNumber(GRID * GRID),
                        price: PRICE,
                        unit: SIDE_UNIT,
                        minPrice: MIN_PRICE,
                    })}
                </span>
                <span className="header__legend">
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--free" />
                        {t("header.free")}
                    </span>
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--reserved" />
                        {t("header.reserved")}
                    </span>
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--invalid" />
                        {t("header.invalid")}
                    </span>
                </span>
                <div className="header__tools">
                    <ThemeToggle />
                    <LanguageSwitcher />
                </div>
            </div>

            <div className="header__row header__row--actions">
                <div className={`notice notice--${status}`}>
                    <span className="notice__icon">
                        <StatusIcon tone={status} />
                    </span>
                    <span>{t(message, { unit: SIDE_UNIT, minPrice: MIN_PRICE })}</span>
                </div>

                <div className="header__actions">
                    {sel && (
                        <span className="header__selection">
                            {t("header.selection", {
                                w: sel.w,
                                h: sel.h,
                                area: formatNumber(Geometry.area(sel)),
                                price: PRICE,
                            })}{" "}
                            <strong>{t("common.amount", { value: formatNumber(Geometry.priceOf(sel)) })}</strong>
                        </span>
                    )}
                    <button className="btn btn-filled" onClick={() => controller.openDrawer()} disabled={!canBuy}>
                        {t("header.buy")}
                    </button>
                </div>
            </div>
        </header>
    );
}