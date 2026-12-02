import { locator } from "ctrl-state";
import { ApiError, ApiErrorKind } from "../../models/error.model";
import { StorageService } from "../storage.service";

export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:5080";

export class ApiClient {
    private storageService = locator.get(StorageService);

    private _headers(extra?: Record<string, string>, isJson: boolean = true): Record<string, string> {
        return {
            ...(isJson ? { "Content-Type": "application/json" } : {}),
            "Accept": "application/json; charset=utf-8",
            "X-Owner-Key": this.storageService.getOwnerKey(),
            ...extra,
        };
    };

    async post(endpoint: string, body?: Record<string, unknown>, headers?: Record<string, string>): Promise<any> {
        try {
            const res = await fetch(`${API_URL}${endpoint}`, { method: "POST", headers: this._headers(headers), body: body ? JSON.stringify(body) : undefined });

            if (!res.ok) throw await this.toApiError(res);

            if (res.status === 204) return undefined;

            return await res.json();
        } catch (e) {
            if (e instanceof ApiError) throw e;
            throw new ApiError(ApiErrorKind.NetworkOrSomething, 0, e instanceof Error ? e.message : String(e));
        }
    }

    async uploadFile(endpoint: string, body: BodyInit, headers?: Record<string, string>): Promise<any> {
        try {
            const res = await fetch(`${API_URL}${endpoint}`, { method: "POST", headers: this._headers(headers, false), body });

            if (!res.ok) throw await this.toApiError(res);

            if (res.status === 204) return undefined;

            return await res.json();
        } catch (e) {
            if (e instanceof ApiError) throw e;
            throw new ApiError(ApiErrorKind.NetworkOrSomething, 0, e instanceof Error ? e.message : String(e));
        }
    }

    async get(endpoint: string, headers?: Record<string, string>): Promise<any> {
        try {
            const res = await fetch(`${API_URL}${endpoint}`, { method: "GET", headers: this._headers(headers) });

            if (!res.ok) throw await this.toApiError(res);

            return await res.json();
        } catch (e) {
            if (e instanceof ApiError) throw e;
            throw new ApiError(ApiErrorKind.NetworkOrSomething, 0, e instanceof Error ? e.message : String(e));
        }
    }

    async delete(endpoint: string, headers?: Record<string, string>) {
        try {
            const res = await fetch(`${API_URL}${endpoint}`, { method: "DELETE", headers: this._headers(headers) });

            if (!res.ok) throw await this.toApiError(res);
        } catch (e) {
            if (e instanceof ApiError) throw e;
            throw new ApiError(ApiErrorKind.NetworkOrSomething, 0, e instanceof Error ? e.message : String(e));
        }
    }

    private async toApiError(res: Response): Promise<ApiError> {
        const body = await res.json().catch(() => null);
        const code = typeof body?.code === "string" ? body.code : null;

        return typeof body?.error === "string"
            ? new ApiError(ApiErrorKind.Api, res.status, body.error, code)
            : new ApiError(ApiErrorKind.Server, res.status);
    }
} 