import { ConsumerStatefulComponent, type ComponentRef } from "ctrl-state";
import { createRef, type ChangeEvent, type DragEvent } from "react";
import { Translation } from "react-i18next";
import { ImageAddIcon } from "../../../assets/icons";
import { purchaseController } from "../../../controllers/purchase/purchase.controller";
import { ALLOWED_IMAGE_TYPES } from "../../../utils/constants";
import "../../theme/purchase/image_dropzone.widget.css";

const ACCEPT = ALLOWED_IMAGE_TYPES.join(",");

export default class ImageDropzone extends ConsumerStatefulComponent {
    private readonly inputRef = createRef<HTMLInputElement>();
    private dragging = false;

    private get purchase() {
        return this.ref.read(purchaseController);
    }

    private setDragging(active: boolean) {
        if (this.dragging === active) return;
        this.setState(() => {
            this.dragging = active;
        });
    }

    private readonly onDragOver = (event: DragEvent<HTMLDivElement>) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();

        const disabled = this.purchase.state.paying;
        event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        this.setDragging(!disabled);
    };

    private readonly onDragLeave = (event: DragEvent<HTMLDivElement>) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        this.setDragging(false);
    };

    private readonly onDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        this.setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file && !this.purchase.state.paying) this.purchase.selectFile(file);
    };

    private readonly onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        input.value = "";
        if (file && !this.purchase.state.paying) this.purchase.selectFile(file);
    };

    private readonly chooseFile = () => this.inputRef.current?.click();

    override consume(ref: ComponentRef) {
        const hasFile = ref.watch(purchaseController.select((s) => s.hasFile));
        const disabled = ref.watch(purchaseController.select((s) => s.paying));
        const active = this.dragging && !disabled;

        return (
            <Translation>
                {(t) => (
                    <>
                        <input
                            ref={this.inputRef}
                            type="file"
                            accept={ACCEPT}
                            hidden
                            disabled={disabled}
                            onChange={this.onFileChange}
                        />

                        <div
                            className={active ? "dropzone dropzone--active" : "dropzone"}
                            onDragOver={this.onDragOver}
                            onDragLeave={this.onDragLeave}
                            onDrop={this.onDrop}
                        >
                            <ImageAddIcon size={32} />
                            {active ? (
                                <span>{t("dropzone.release")}</span>
                            ) : (
                                <>
                                    <span>{t("dropzone.drag")}</span>
                                    <span className="dropzone__or">{t("dropzone.or")}</span>
                                    <button
                                        type="button"
                                        className="btn btn-tonal btn-with-icon"
                                        disabled={disabled}
                                        onClick={this.chooseFile}
                                    >
                                        <ImageAddIcon />
                                        {hasFile ? t("dropzone.another") : t("dropzone.choose")}
                                    </button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </Translation>
        );
    }
}
