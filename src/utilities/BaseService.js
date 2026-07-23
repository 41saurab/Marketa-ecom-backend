import { ApiError } from "./ApiError.js";
import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";

/**
 * Generic CRUD data-access layer for simple Mongoose-backed modules.
 *
 * The original project hand-wrote the exact same totalCount / listAllData /
 * getDataById / updateSingleXById / deleteById methods (with the same
 * try/catch/throw boilerplate) separately in categoryService, brandService,
 * and bannerService. Those three modules extend this class now and only
 * implement what's actually specific to them (create-data transforms, slugs).
 */
export class BaseService {
    /**
     * @param {import("mongoose").Model} model
     * @param {{path: string, select: string[]}[]} populateFields
     */
    constructor(model, populateFields = []) {
        this.model = model;
        this.populateFields = populateFields;
    }

    /** @param {import("mongoose").Query} query */
    applyPopulate(query) {
        return this.populateFields.reduce((q, { path, select }) => q.populate(path, select), query);
    }

    create = async (data) => {
        const doc = new this.model(data);
        return await doc.save();
    };

    totalCount = async (filter = {}) => {
        return await this.model.countDocuments(filter);
    };

    listAllData = async ({ limit = 10, skip = 0, filter = {}, sort = { createdAt: "desc" } } = {}) => {
        const query = this.model.find(filter).sort(sort).skip(skip).limit(limit);
        return await this.applyPopulate(query);
    };

    getDataById = async (id, notFoundMessage = "Resource does not exist") => {
        const doc = await this.applyPopulate(this.model.findById(id));
        if (!doc) {
            throw new ApiError({ message: notFoundMessage, httpCode: httpResponseCode.NOT_FOUND, errorCode: httpResponseStatus.notFound });
        }
        return doc;
    };

    getSingleDataByFilter = async (filter, notFoundMessage = "Resource does not exist") => {
        const doc = await this.applyPopulate(this.model.findOne(filter));
        if (!doc) {
            throw new ApiError({ message: notFoundMessage, httpCode: httpResponseCode.NOT_FOUND, errorCode: httpResponseStatus.notFound });
        }
        return doc;
    };

    updateById = async (id, data, notUpdatedMessage = "Resource not updated.", errorCode = httpResponseStatus.notFound) => {
        const updated = await this.model.findByIdAndUpdate(id, { $set: data }, { new: true });
        if (!updated) {
            throw new ApiError({ message: notUpdatedMessage, httpCode: httpResponseCode.BAD_REQUEST, errorCode });
        }
        return updated;
    };

    deleteById = async (id, notDeletedMessage = "Resource not deleted.", errorCode = httpResponseStatus.notFound) => {
        const deleted = await this.model.findByIdAndDelete(id);
        if (!deleted) {
            throw new ApiError({ message: notDeletedMessage, httpCode: httpResponseCode.BAD_REQUEST, errorCode });
        }
        return deleted;
    };
}
