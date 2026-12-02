import { useRead, useSelect } from "ctrl-state";
import { InfoIcon, SuccessIcon, WarningIcon } from "../../assets/icons";
import { GRID, MIN_PRICE, PRICE, SIDE_UNIT } from "../../utils/constants";
import { Geometry } from "../../utils/geometry";
import { BoardController } from "../../controllers/board/board.controller";
import { StatusTone } from "../../controllers/board/board.state";
import "../theme/header.widget.css";

const formatNumber = (n: number) => n.toLocaleString("hu-HU");

function StatusIcon({ tone }: { tone: StatusTone }) {
    if (tone === StatusTone.Error) return <WarningIcon color="currentColor" />;
    if (tone === StatusTone.Ok) return <SuccessIcon color="currentColor" />;
    return <InfoIcon color="currentColor" />;
}

export default function Header() {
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
                    {`${formatNumber(GRID * GRID)} pixel · ${PRICE} Ft / pixel · minimum ${SIDE_UNIT}×${SIDE_UNIT} pixel (${MIN_PRICE} Ft) · minden oldal ${SIDE_UNIT}-tel osztható`}
                </span>
                <span className="header__legend">
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--free" />
                        Szabad
                    </span>
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--reserved" />
                        Foglalt
                    </span>
                    <span className="header__legend-item">
                        <span className="header__swatch header__swatch--invalid" />
                        Érvénytelen
                    </span>
                </span>
            </div>

            <div className="header__row header__row--actions">
                <div className={`notice notice--${status}`}>
                    <span className="notice__icon">
                        <StatusIcon tone={status} />
                    </span>
                    <span>{message}</span>
                </div>

                <div className="header__actions">
                    {sel && (
                        <span className="header__selection">
                            {sel.w}×{sel.h} px · {formatNumber(Geometry.area(sel))} px × {PRICE} Ft ={" "}
                            <strong>{formatNumber(Geometry.priceOf(sel))} Ft</strong>
                        </span>
                    )}
                    <button className="btn btn-filled" onClick={() => controller.openDrawer()} disabled={!canBuy}>
                        Megveszem
                    </button>
                </div>
            </div>
        </header>
    );
}
