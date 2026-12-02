export enum ApiErrorKind {
    NetworkOrSomething = "networkOrSomething",
    Server = "server",
    Api = "api",
}

export class ApiError extends Error {
    readonly kind: ApiErrorKind;
    readonly status: number;
    readonly code: string | null;

    constructor(
        _kind: ApiErrorKind,
        _status: number,
        _message: string = "",
        _code: string | null = null,
    ) {
        super(_message);
        this.kind = _kind;
        this.status = _status;
        this.code = _code ?? null;
    }
}