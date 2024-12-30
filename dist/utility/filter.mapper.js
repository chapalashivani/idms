"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilterMapper = void 0;
const typeorm_1 = require("typeorm");
let _ = require('lodash');
const FilterMapper = (filter_input = {}, searchInputDto) => {
    let { search, search_by } = searchInputDto;
    let { sort_by, sort, ...rest } = filter_input;
    if (filter_input?.search) {
        search = filter_input.search;
        delete rest.search;
    }
    if (filter_input?.search_by) {
        search_by = filter_input.search_by;
        delete rest.search_by;
    }
    let searchFilter = { ...rest };
    let searchBy = search_by ? search_by : "name";
    let serachProps = searchBy.split(',');
    let filters = [];
    if (search) {
        serachProps.forEach(p => {
            let filterData = { ...searchFilter };
            _.set(filterData, p, (0, typeorm_1.ILike)("%" + search + "%"));
            filters.push(filterData);
        });
        return filters;
    }
    return searchFilter;
};
exports.FilterMapper = FilterMapper;
//# sourceMappingURL=filter.mapper.js.map