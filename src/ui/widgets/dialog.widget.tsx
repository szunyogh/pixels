import { StatefulComponent, StatelessComponent } from "ctrl-state";
import { createRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Translation } from "react-i18next";
import type { DialogType } from "../../controllers/indicator/indicator.state";
import { buildShape, shapeToPaths, CELL, PAD } from "../../core/pixel_shape";
import "../theme/dialog.css";

export interface PixelDialogProps {
    open: boolean;
    type: DialogType;
    message: ReactNode;
    title?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    dismissible?: boolean;
    confirm?: boolean;
    onClose: (confirmed: boolean) => void;
}

const DEFAULT_TITLES: Record<DialogType, string> = {
    success: "Siker",
    warning: "Figyelem",
    error: "Hiba",
    info: "Információ",
};

const ICON_PATHS: Record<DialogType, string> = {
    success: "M7 1h1v1H7z M6 2h2v1H6z M0 3h1v1H0z M5 3h2v1H5z M0 4h2v1H0z M4 4h2v1H4z M1 5h4v1H1z M2 6h2v1H2z",
    warning: "M3 0h2v5H3z M3 6h2v2H3z",
    error: "M0 1h2v1H0z M6 1h2v1H6z M1 2h2v1H1z M5 2h2v1H5z M2 3h4v1H2z M3 4h2v1H3z M2 5h4v1H2z M1 6h2v1H1z M5 6h2v1H5z M0 7h2v1H0z M6 7h2v1H6z",
    info: "M3 0h2v2H3z M2 3h3v1H2z M3 4h2v3H3z M2 7h4v1H2z",
};

const REVEAL_MS = 1100;
const REVEAL_STEPS = 32;

export class PixelDialog extends StatelessComponent<PixelDialogProps> {
    override build() {
        if (!this.props.open || typeof document === "undefined") return null;
        return createPortal(<OpenDialog {...this.props} />, document.body);
    }
}

const dialogs: OpenDialog[] = [];
let previousOverflow = "";
let nextId = 0;

class OpenDialog extends StatefulComponent<PixelDialogProps> {
    private readonly confirmRef = createRef<HTMLButtonElement>();
    private frame: HTMLDivElement | null = null;
    private previousFocus: HTMLElement | null = null;
    private id = "";

    override initState() {
        this.id = `pixel-dialog-${++nextId}`;
    }

    private get isTop() {
        return dialogs[dialogs.length - 1] === this;
    }

    private readonly bindFrame = (frame: HTMLDivElement | null) => {
        if (frame === this.frame) return;
        this.detach();
        if (!frame) return;

        this.frame = frame;
        const active = document.activeElement;
        this.previousFocus = active instanceof HTMLElement ? active : null;
        if (dialogs.length === 0) {
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
        }
        dialogs.push(this);
        document.addEventListener("keydown", this.onKeyDown);
        this.confirmRef.current?.focus({ preventScroll: true });
    };

    private detach() {
        if (!this.frame) return;
        document.removeEventListener("keydown", this.onKeyDown);
        const index = dialogs.indexOf(this);
        const above = dialogs[index + 1];
        if (above && this.frame.contains(above.previousFocus)) {
            above.previousFocus = this.previousFocus;
        }
        dialogs.splice(index, 1);
        if (!dialogs.length) document.body.style.overflow = previousOverflow;
        if (!above && this.previousFocus?.isConnected) {
            this.previousFocus.focus({ preventScroll: true });
        }
        this.previousFocus = null;
        this.frame = null;
    }

    override dispose() {
        this.detach();
    }

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (!this.frame || !this.isTop) return;
        if (event.key === "Escape") {
            event.stopPropagation();
            if (!event.defaultPrevented && !event.isComposing && this.props.dismissible !== false) {
                event.preventDefault();
                this.props.onClose(false);
            }
            return;
        }
        if (event.key !== "Tab" || event.defaultPrevented) return;

        const controls = Array.from(this.frame.querySelectorAll<HTMLElement>(
            'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
        )).filter((el) =>
            el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest("[inert]") &&
            el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden",
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first || !last) return;

        const active = document.activeElement;
        if (!this.frame.contains(active) || active === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
        }
    };

    override build() {
        const { type, message, title, confirmLabel, cancelLabel, confirm, dismissible = true, onClose } = this.props;
        const titleId = `${this.id}-title`;
        const messageId = `${this.id}-message`;
        const showCancel = Boolean(confirm || cancelLabel);
        const role = type === "error" || type === "warning" || showCancel ? "alertdialog" : "dialog";

        return (
            <Translation>
                {(t) => (
                    <div
                        className="pixel-dialog-backdrop"
                        onMouseDown={(event) => {
                            if (event.target !== event.currentTarget) return;
                            event.preventDefault();
                            if (this.isTop && dismissible) onClose(false);
                        }}
                    >
                        <div
                            ref={this.bindFrame}
                            className={`pixel-dialog pixel-dialog--${type}`}
                            style={{ padding: PAD * CELL }}
                            role={role}
                            aria-modal="true"
                            aria-labelledby={titleId}
                            aria-describedby={messageId}
                        >
                            <PixelBackground />
                            <div className="pixel-dialog__content">
                                <div className="pixel-dialog__header">
                                    <span className="pixel-dialog__badge">
                                        <svg className="pixel-dialog__icon" viewBox="0 0 8 8" width="24" height="24" aria-hidden="true">
                                            <path d={ICON_PATHS[type]} />
                                        </svg>
                                    </span>
                                    <h2 id={titleId} className="pixel-dialog__title">
                                        {title ?? t(`dialog.${type}`, DEFAULT_TITLES[type])}
                                    </h2>
                                </div>

                                <div id={messageId} className="pixel-dialog__message">
                                    {message}
                                </div>

                                <div className="pixel-dialog__actions">
                                    {showCancel && (
                                        <button type="button" className="btn btn-outlined" onClick={() => onClose(false)}>
                                            {cancelLabel ?? t("dialog.cancel", "Mégse")}
                                        </button>
                                    )}
                                    <button
                                        ref={this.confirmRef}
                                        type="button"
                                        className="btn btn-filled"
                                        onClick={() => onClose(true)}
                                    >
                                        {confirmLabel ?? t("dialog.ok", "OK")}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Translation>
        );
    }
}

class PixelBackground extends StatefulComponent {
    private seed = 0;
    private width = 0;
    private height = 0;
    private shape: ReturnType<typeof buildShape> | null = null;
    private paths: ReturnType<typeof shapeToPaths> | null = null;
    private step = 0;
    private startedAt = 0;
    private raf: number | null = null;
    private observer: ResizeObserver | null = null;
    private frame: HTMLElement | null = null;

    override initState() {
        this.seed = Math.floor(Math.random() * 2 ** 31);
    }

    private readonly bindSvg = (svg: SVGSVGElement | null) => {
        this.stop();
        if (!svg?.parentElement) return;
        this.frame = svg.parentElement;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        this.step = reduced ? REVEAL_STEPS : 0;
        this.measure();
        this.observer = new ResizeObserver(this.measure);
        this.observer.observe(this.frame);
        if (!reduced) {
            this.startedAt = performance.now();
            this.raf = requestAnimationFrame(this.tick);
        }
    };

    private readonly measure = () => {
        if (!this.frame) return;
        const { offsetWidth: width, offsetHeight: height } = this.frame;
        if (width === this.width && height === this.height && this.shape) return;
        this.width = width;
        this.height = height;
        this.shape = width && height ? buildShape(width, height, this.seed) : null;
        this.updatePaths();
    };

    private readonly tick = (now: number) => {
        this.raf = null;
        if (!this.frame) return;
        const progress = Math.max(0, Math.min(1, (now - this.startedAt) / REVEAL_MS));
        const step = Math.round(progress * REVEAL_STEPS);
        if (step !== this.step) {
            this.step = step;
            this.updatePaths();
        }
        if (step < REVEAL_STEPS) this.raf = requestAnimationFrame(this.tick);
    };

    private updatePaths() {
        const paths = this.shape ? shapeToPaths(this.shape, this.step / REVEAL_STEPS) : null;
        this.setState(() => { this.paths = paths; });
    }

    private stop() {
        if (this.raf !== null) cancelAnimationFrame(this.raf);
        this.raf = null;
        this.observer?.disconnect();
        this.observer = null;
        this.frame = null;
        this.shape = null;
    }

    override dispose() {
        this.stop();
    }

    override build() {
        const paths = this.paths;
        return (
            <svg
                ref={this.bindSvg}
                className="pixel-dialog__bg"
                width={paths ? paths.cols * CELL : 0}
                height={paths ? paths.rows * CELL : 0}
                aria-hidden="true"
            >
                {paths && (
                    <>
                        <path className="pd-body" d={paths.body} />
                        <path className="pd-dim" d={paths.dim} />
                        <path className="pd-faint" d={paths.faint} />
                        <path className="pd-mid" d={paths.mid} />
                        <path className="pd-hot" d={paths.hot} />
                    </>
                )}
            </svg>
        );
    }
}
