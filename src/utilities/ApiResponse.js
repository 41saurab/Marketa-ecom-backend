/**
 * Standard success response envelope. Every controller in the original project
 * hand-rolled this same shape (`{ data, message, status, options }`, sometimes
 * `{ detail, ... }` instead of `data`) on every single response. Centralizing it
 * here keeps the envelope consistent and makes controllers read as pure business
 * logic instead of repeated formatting.
 */
export class ApiResponse {
    constructor(data = null, message = "Success", status = "SUCCESS_OK", options = null) {
        this.data = data;
        this.message = message;
        this.status = status;
        this.options = options;
    }
}
