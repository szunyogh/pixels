import { useRead, useSelect } from "ctrl-state";
import { useRef, useState, type DragEvent } from "react";
import { PurchaseController } from "../../../controllers/purchase/purchase.controller";
import { ALLOWED_IMAGE_TYPES } from "../../../utils/constants";
import { ImageAddIcon } from "../../../assets/icons";
import "../../theme/purchase/image_dropzone.widget.css";

export default function ImageDropzone() {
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
                    <span>Engedd el a képet</span>
                ) : (
                    <>
                        <span>Húzd ide a képet vagy GIF-et</span>
                        <span className="dropzone__or">vagy</span>
                        <button
                            type="button"
                            className="btn btn-tonal btn-with-icon"
                            disabled={disabled}
                            onClick={() => inputRef.current?.click()}
                        >
                            <ImageAddIcon />
                            {hasFile ? "Másik kép" : "Kép kiválasztása"}
                        </button>
                    </>
                )}
            </div>
        </>
    );
}
