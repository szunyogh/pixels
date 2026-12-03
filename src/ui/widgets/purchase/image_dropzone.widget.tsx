import { useRead, useSelect } from "ctrl-state";
import { useRef, useState, type DragEvent } from "react";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { ALLOWED_IMAGE_TYPES } from "../../../utils/constants";
import { ImageAddIcon } from "../../../assets/icons";
import "../../theme/purchase/image_dropzone.widget.css";
import { useTranslation } from "react-i18next";

export default function ImageDropzone() {
    const { t } = useTranslation();

    const purchase = useRead(PurchaseController);
    const hasFile = useSelect(PurchaseController, (s) => s.hasFile);
    const disabled = useSelect(PurchaseController, (s) => s.paying);

    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const onDragOver = (e: DragEvent) => {
        if (disabled || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
    };

    const onDragLeave = (e: DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    };

    const onDrop = (e: DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && !disabled) purchase.selectFile(file);
    };

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                hidden
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) purchase.selectFile(file);
                }}
            />

            <div
                className={`dropzone${dragging ? " dropzone--active" : ""}`}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <ImageAddIcon size={32} />
                {dragging ? (
                    <span>{t("dropzone.release")}</span>
                ) : (
                    <>
                        <span>{t("dropzone.drag")}</span>
                        <span className="dropzone__or">{t("dropzone.or")}</span>
                        <button
                            type="button"
                            className="btn btn-tonal btn-with-icon"
                            disabled={disabled}
                            onClick={() => inputRef.current?.click()}
                        >
                            <ImageAddIcon />
                            {hasFile ? t("dropzone.another") : t("dropzone.choose")}
                        </button>
                    </>
                )}
            </div>
        </>
    );
}
