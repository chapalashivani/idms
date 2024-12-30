"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginationMapper = void 0;
const PaginationMapper = (paginateInput) => {
    let { page, per_page } = paginateInput;
    const skip = parseInt(page) > 1 ? (parseInt(page) - 1) * parseInt(per_page) : 0;
    return {
        page: parseInt(page) || 1,
        take: parseInt(per_page) || 10,
        skip: skip,
    };
};
exports.PaginationMapper = PaginationMapper;
//# sourceMappingURL=pagination.mapper.js.map