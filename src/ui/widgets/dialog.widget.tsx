import { useEffect, useLayoutEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { buildShape, shapeToPaths, CELL, PAD } from '../../core/pixel_shape';
import "../theme/dialog.css";
import type { DialogType } from '../../controllers/indicator/indicator.state';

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
    success: 'Siker',
    warning: 'Figyelem',
    error: 'Hiba',
    info: 'Információ',
};

const ICONS: Record<DialogType, ReactNode> = {
    success: (
        <path d="M7 1h1v1H7z M6 2h2v1H6z M0 3h1v1H0z M5 3h2v1H5z M0 4h2v1H0z M4 4h2v1H4z M1 5h4v1H1z M2 6h2v1H2z" />
    ),
    warning: (
        <path d="M3 0h2v5H3z M3 6h2v2H3z" />
    ),
    error: (
        <path d="M0 1h2v1H0z M6 1h2v1H6z M1 2h2v1H1z M5 2h2v1H5z M2 3h4v1H2z M3 4h2v1H3z M2 5h4v1H2z M1 6h2v1H1z M5 6h2v1H5z M0 7h2v1H0z M6 7h2v1H6z" />
    ),
    info: (
        <path d="M3 0h2v2H3z M2 3h3v1H2z M3 4h2v3H3z M2 7h4v1H2z" />
    ),
};

function PixelIcon({ type }: { type: DialogType }) {
    return (
        <svg className="pixel-dialog__icon" viewBox="0 0 8 8" width="24" height="24" aria-hidden="true">
            {ICONS[type]}
        </svg>
    );
}

const REVEAL_MS = 1100;
const REVEAL_STEPS = 32;

export function PixelDialog({
    open,
    type,
    message,
    title,
    confirmLabel,
    cancelLabel,
    dismissible = true,
    confirm,
    onClose,
}: PixelDialogProps) {
    const { t } = useTranslation();
    const titleId = useId();
    const messageId = useId();
    const frameRef = useRef<HTMLDivElement>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const [size, setSize] = useState({ w: 0, h: 0 });
    const [reveal, setReveal] = useState(0);

    const seed = useMemo(() => Math.floor(Math.random() * 2 ** 31), [open]);

    useLayoutEffect(() => {
        const el = frameRef.current;
        if (!open || !el) return;
        const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, [open]);

    useEffect(() => {
        if (!open) {
            setReveal(0);
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setReveal(1);
            return;
        }
        setReveal(0);
        const start = performance.now();
        let last = -1;
        let raf = 0;
        const tick = (now: number) => {
            const p = Math.min(1, (now - start) / REVEAL_MS);
            const q = Math.round(p * REVEAL_STEPS) / REVEAL_STEPS;
            if (q !== last) {
                last = q;
                setReveal(q);
            }
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        confirmRef.current?.focus();

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && dismissible) {
                e.stopPropagation();
                onCloseRef.current(false);
            }
        };
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
            previouslyFocused?.focus?.();
        };
    }, [open, dismissible]);

    const shape = useMemo(
        () => (size.w > 0 ? buildShape(size.w, size.h, seed) : null),
        [size.w, size.h, seed],
    );
    const paths = useMemo(() => (shape ? shapeToPaths(shape, reveal) : null), [shape, reveal]);

    if (!open) return null;

    const trapTab = (e: React.KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        const buttons = frameRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)');
        if (!buttons || buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    const role = type === 'error' || type === 'warning' || confirm || cancelLabel ? 'alertdialog' : 'dialog';

    return createPortal(
        <div
            className="pixel-dialog-backdrop"
            onMouseDown={(e) => {
                if (dismissible && e.target === e.currentTarget) onClose(false);
            }}
        >
            <div
                ref={frameRef}
                className={`pixel-dialog pixel-dialog--${type}`}
                style={{ padding: PAD * CELL }}
                role={role}
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={messageId}
                onKeyDown={trapTab}
            >
                {paths && (
                    <svg
                        className="pixel-dialog__bg"
                        width={paths.cols * CELL}
                        height={paths.rows * CELL}
                        aria-hidden="true"
                    >
                        <path className="pd-body" d={paths.body} />
                        <path className="pd-dim" d={paths.dim} />
                        <path className="pd-faint" d={paths.faint} />
                        <path className="pd-mid" d={paths.mid} />
                        <path className="pd-hot" d={paths.hot} />
                    </svg>
                )}

                <div className="pixel-dialog__content">
                    <div className="pixel-dialog__header">
                        <span className="pixel-dialog__badge">
                            <PixelIcon type={type} />
                        </span>
                        <h2 id={titleId} className="pixel-dialog__title">
                            {title ?? t(`dialog.${type}`, DEFAULT_TITLES[type])}
                        </h2>
                    </div>

                    <div id={messageId} className="pixel-dialog__message">
                        {message}
                    </div>

                    <div className="pixel-dialog__actions">
                        {(confirm || cancelLabel) && (
                            <button type="button" className="btn btn-outlined" onClick={() => onClose(false)}>
                                {cancelLabel ?? t('dialog.cancel', 'Mégse')}
                            </button>
                        )}
                        <button
                            ref={confirmRef}
                            type="button"
                            className="btn btn-filled"
                            onClick={() => onClose(true)}
                        >
                            {confirmLabel ?? t('dialog.ok', 'OK')}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}