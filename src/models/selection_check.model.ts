export class SelectionCheckModel {
    readonly valid: boolean;
    readonly message: string;

    constructor(valid: boolean, message: string) {
        this.valid = valid;
        this.message = message;
    }
}