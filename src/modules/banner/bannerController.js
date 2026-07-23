import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { BaseController } from "../../utilities/BaseController.js";
import { bannerSvc } from "./bannerService.js";

class BannerController extends BaseController {
    constructor() {
        super(bannerSvc, {
            entityLabel: "Banner",
            statusKeys: httpResponseStatus.banner,
            transformCreate: bannerSvc.transformBannerCreateData,
            transformUpdate: bannerSvc.transformBannerUpdateData,
            homeLimit: 10,
            homeExtraFilter: () => ({
                startDate: { $lte: new Date() },
                endDate: { $gte: new Date() },
            }),
        });
    }
}

export const bannerCtrl = new BannerController();
