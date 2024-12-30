"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationResponse = void 0;
const PaginationResponse = (output) => {
    let { data, total, pagination } = output;
    let { take, page } = pagination;
    return {
        results: data,
        pagination: {
            per_page: take,
            page: page,
            found: data?.length || 0,
            total,
        },
    };
};
exports.PaginationResponse = PaginationResponse;
//# sourceMappingURL=pagination.response.js.map