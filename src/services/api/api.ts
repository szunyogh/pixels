import axios from "axios";
import type { AxiosInstance } from "axios";
import { Provider, Ref } from "ctrl-state";
import { ApiError, ApiErrorKind } from "../../models/error.model";
import { storageService } from "../storage.service";

export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:5080";

export const apiClientProvider = new Provider((ref) => new ApiClient(ref));

export class ApiClient {
    private http: AxiosInstance = axios.create({
        baseURL: API_URL,
        headers: { Accept: "application/json; charset=utf-8" },
    });

    constructor(ref: Ref) {
        const _storageService = ref.read(storageService);

        this.http.interceptors.request.use((config) => {
            config.headers.set("X-Owner-Key", _storageService.getOwnerKey());
            return config;
        });

        this.http.interceptors.response.use(
            (res) => {
                if (res.status === 204) res.data = undefined;
                return res;
            },
            (e) => Promise.reject(this.toApiError(e)),
        );
    }

    async get<T = any>(endpoint: string, headers?: Record<string, string>): Promise<T> {
        const res = await this.http.get<T>(endpoint, { headers });
        return res.data;
    }

    async post<T = any>(endpoint: string, body?: Record<string, unknown>, headers?: Record<string, string>): Promise<T> {
        const res = await this.http.post<T>(endpoint, body, { headers });
        return res.data;
    }

    async uploadFile<T = any>(endpoint: string, body: FormData, headers?: Record<string, string>): Promise<T> {
        const res = await this.http.post<T>(endpoint, body, { headers });
        return res.data;
    }

    async delete(endpoint: string, headers?: Record<string, string>): Promise<void> {
        await this.http.delete(endpoint, { headers });
    }

    private toApiError(e: unknown): ApiError {
        if (e instanceof ApiError) return e;

        if (axios.isAxiosError<{ error?: unknown; code?: unknown }>(e) && e.response) {
            const body = e.response.data;
            const code = typeof body?.code === "string" ? body.code : null;

            return typeof body?.error === "string"
                ? new ApiError(ApiErrorKind.Api, e.response.status, body.error, code)
                : new ApiError(ApiErrorKind.Server, e.response.status);
        }

        return new ApiError(ApiErrorKind.NetworkOrSomething, 0, e instanceof Error ? e.message : String(e));
    }
}