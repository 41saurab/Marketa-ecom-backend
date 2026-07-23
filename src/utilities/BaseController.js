import { ApiResponse } from "./ApiResponse.js";
import { asyncHandler } from "./asyncHandler.js";

/**
 * Generic REST CRUD controller for simple "admin manages a list of things
 * with an image and a status" modules (category, brand, banner in this
 * project). The original had three near-identical controllers - same
 * pagination/keyword-search logic, same response shapes, same
 * store/list/getById/update/delete/getForHome flow - differing only in
 * entity name and a couple of status labels. This class captures the shared
 * shape; subclasses supply the entity-specific bits via config and can add
 * their own extra endpoints (e.g. detailBySlug).
 */
export class BaseController {
    /**
     * @param {import("./BaseService.js").BaseService} service
     * @param {Object} config
     * @param {string} config.entityLabel - e.g. "Category" (used in messages).
     * @param {Object} config.statusKeys - the httpResponseStatus.<entity> block.
     * @param {(req: import("express").Request) => Promise<Object>} config.transformCreate
     * @param {(req: import("express").Request, oldValue: Object) => Promise<Object>} config.transformUpdate
     * @param {number} [config.homeLimit]
     * @param {() => Object} [config.homeExtraFilter] - extra filter fields merged into the "for home" query.
     */
    constructor(service, { entityLabel, statusKeys, transformCreate, transformUpdate, homeLimit = 16, homeExtraFilter = () => ({}) }) {
        this.service = service;
        this.entityLabel = entityLabel;
        this.statusKeys = statusKeys;
        this.transformCreate = transformCreate;
        this.transformUpdate = transformUpdate;
        this.homeLimit = homeLimit;
        this.homeExtraFilter = homeExtraFilter;
    }

    store = asyncHandler(async (req, res) => {
        const data = await this.transformCreate(req);
        const created = await this.service.create(data);
        res.status(201).json(new ApiResponse(created, `${this.entityLabel} created successfully`, this.statusKeys.createSuccess));
    });

    list = asyncHandler(async (req, res) => {
        const page = +req.query.page || 1;
        const limit = +req.query.limit || 10;
        const skip = (page - 1) * limit;

        let filter = {};
        if (req.query.keyword) {
            filter = { $or: [{ title: new RegExp(req.query.keyword, "i") }, { description: new RegExp(req.query.keyword, "i") }] };
        }

        const [data, totalData] = await Promise.all([this.service.listAllData({ limit, skip, filter }), this.service.totalCount(filter)]);

        res.json(new ApiResponse(data, `${this.entityLabel}s retrieved successfully`, this.statusKeys.listAllSuccess, { page, limit, totalData }));
    });

    getById = asyncHandler(async (req, res) => {
        const data = await this.service.getDataById(req.params.id, `${this.entityLabel} does not exist`);
        res.json(new ApiResponse(data, `${this.entityLabel} detail`, this.statusKeys.getByIdSuccess));
    });

    update = asyncHandler(async (req, res) => {
        const existing = await this.service.getDataById(req.params.id, `${this.entityLabel} does not exist`);
        const data = await this.transformUpdate(req, existing);
        const updated = await this.service.updateById(req.params.id, data, `${this.entityLabel} not updated.`, this.statusKeys.updateError);
        res.json(new ApiResponse(updated, `${this.entityLabel} updated successfully`, this.statusKeys.updateSuccess));
    });

    remove = asyncHandler(async (req, res) => {
        await this.service.getDataById(req.params.id, `${this.entityLabel} does not exist`);
        const deleted = await this.service.deleteById(req.params.id, `${this.entityLabel} not deleted.`, this.statusKeys.deleteError);
        res.json(new ApiResponse(deleted, `${this.entityLabel} deleted successfully`, this.statusKeys.deleteSuccess));
    });

    getForHome = asyncHandler(async (req, res) => {
        const data = await this.service.listAllData({
            limit: this.homeLimit,
            skip: 0,
            filter: { status: "active", ...this.homeExtraFilter() },
        });
        res.json(new ApiResponse(data, `${this.entityLabel}s retrieved successfully`, this.statusKeys.getForHomeSuccess));
    });
}
