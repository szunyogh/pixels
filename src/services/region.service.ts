import { Provider, Ref } from "ctrl-state";
import { apiClientProvider } from "./api/api";
import { RegionModel } from "../models/region.model";
import { RectModel } from "../models/rect.model";

export const regionService = new Provider((ref) => new RegionService(ref));

export class RegionService {
    private readonly ref: Ref;

    constructor(ref: Ref) {
        this.ref = ref;
    }

    private get api() {
        return this.ref.read(apiClientProvider);
    }

    async getRegions(): Promise<RegionModel[]> {
        try {
            const json = await this.api.get("/api/regions");
            return json.map(RegionModel.fromJson);
        } catch (e) {
            console.error("[RegionService] Failed to fetch regions", e);
            return [];
        }
    }

    async reserveRegion(rect: RectModel): Promise<RegionModel | null> {
        try {
            const json = await this.api.post("/api/regions/reserve", rect.toJson());
            return RegionModel.fromJson(json);
        } catch (e) {
            console.error("[RegionService] Failed to reserve region", e);
            return null;
        }
    }

    async releaseRegion(id: string) {
        try {
            await this.api.delete(`/api/regions/${id}`);
        } catch (e) {
            console.error("[RegionService] Failed to release region", e);
        }
    }

    async uploadImage(id: string, file: File) {
        try {
            const formData = new FormData();
            formData.append("image", file);
            await this.api.uploadFile(`/api/regions/${id}/image`, formData);
        } catch (e) {
            console.error("[RegionService] Failed to upload image", e);
        }
    }

    async startCheckout(id: string): Promise<string | null> {
        try {
            const json = await this.api.post(`/api/regions/${id}/checkout`);
            return json.url as string;
        } catch (e) {
            console.error("[RegionService] Failed to start checkout", e);
            return null;
        }
    }
}