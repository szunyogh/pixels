import { ConsumerComponent, StatelessComponent, type ComponentRef } from "ctrl-state";
import { Translation } from "react-i18next";
import { InfoIcon, SuccessIcon, WarningIcon } from "../../assets/icons";
import { boardController } from "../../controllers/board/board.controller";
import { StatusTone } from "../../controllers/board/board.state";
import { GRID, MIN_PRICE, PRICE, SIDE_UNIT } from "../../utils/constants";
import { formatNumber } from "../../utils/format";
import { Geometry } from "../../utils/geometry";
import LanguageSwitcher from "./language_switcher.widget";
import "../theme/header.widget.css";
import { ThemeToggle } from "./theme_toggle";

const LEGEND = [
    { tone: "free", key: "header.free" },
    { tone: "reserved", key: "header.reserved" },
    { tone: "invalid", key: "header.invalid" },
] as const;

export default class Header extends StatelessComponent {
    override build() {
        return (
            <header className="header">
                <div className="header__row header__row--info">
                    <strong className="header__title">Pixels</strong>
                    <Translation>
                        {(t) => (
                            <>
                                <span>
                                    {t("header.info", {
                                        total: formatNumber(GRID * GRID),
                                        price: PRICE,
                                        unit: SIDE_UNIT,
                                        minPrice: MIN_PRICE,
                                    })}
                                </span>
                                <span className="header__legend">
                                    {LEGEND.map(({ tone, key }) => (
                                        <span key={tone} className="header__legend-item">
                                            <span className={`header__swatch header__swatch--${tone}`} />
                                            {t(key)}
                                        </span>
                                    ))}
                                </span>
                            </>
                        )}
                    </Translation>
                    <div className="header__tools">
                        <ThemeToggle />
                        <LanguageSwitcher />
                    </div>
                </div>

                <div className="header__row header__row--actions">
                    <BoardNotice />
                    <div className="header__actions">
                        <SelectionSummary />
                        <BuyButton />
                    </div>
                </div>
            </header>
        );
    }
}

class BoardNotice extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const status = ref.watch(boardController.select((s) => s.status));
        const message = ref.watch(boardController.select((s) => s.message));
        const Icon = status === StatusTone.Error ? WarningIcon : status === StatusTone.Ok ? SuccessIcon : InfoIcon;

        return (
            <div className={`notice notice--${status}`} role="status">
                <span className="notice__icon" aria-hidden="true">
                    <Icon color="currentColor" />
                </span>
                <Translation>
                    {(t) => <span>{t(message, { unit: SIDE_UNIT, minPrice: MIN_PRICE })}</span>}
                </Translation>
            </div>
        );
    }
}

class SelectionSummary extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const sel = ref.watch(boardController.select((s) => s.sel));
        if (!sel) return null;

        return (
            <Translation>
                {(t) => (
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
            </Translation>
        );
    }
}

class BuyButton extends ConsumerComponent {
    override consume(ref: ComponentRef) {
        const canBuy = ref.watch(boardController.select((s) => s.canBuy));

        return (
            <button
                type="button"
                className="btn btn-filled"
                disabled={!canBuy}
                onClick={() => void ref.read(boardController).openDrawer()}
            >
                <Translation>{(t) => t("header.buy")}</Translation>
            </button>
        );
    }
}
