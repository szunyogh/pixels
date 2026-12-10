import { locator } from "ctrl-state";
import { StorageService } from "../services/storage.service";
import { ApiClient } from "../services/api/api";
import { RegionService } from "../services/region.service";
import { BoardHubService } from "../services/board_hub.service";
import { NavigationService } from "../services/navigation.service";
import { router } from "./router";
import { BoardController } from "../controllers/board/board.controller";
import { PurchaseController } from "../controllers/purchase/purchase.controller";
import { SettingController } from "../controllers/setting/setting.controller";
import { IndicatorController } from "../controllers/indicator/indicator.controller";

export function setupLocator() {
    locator
        .register(NavigationService, () => new NavigationService(router))
        .register(StorageService, () => new StorageService())
        .register(ApiClient, () => new ApiClient())
        .register(RegionService, () => new RegionService())
        .register(BoardHubService, () => new BoardHubService())
        .register(BoardController, () => new BoardController())
        .register(PurchaseController, () => new PurchaseController())
        .register(SettingController, () => new SettingController())
        .register(IndicatorController, () => new IndicatorController());
}