import { ILike } from "typeorm";
import { SearchInputDto } from "./search/search.input.dto";
let _ = require('lodash');

export const FilterMapper = (
  filter_input: any,
  search_input: SearchInputDto
) => {
  let { search, search_by } = search_input;
  let { sort_by, sort, ...rest } = filter_input;
  if (filter_input?.search) {
    search = filter_input.search;
    delete rest.search;
  }
  if (filter_input?.search_by) {
    search_by = filter_input.search_by;
    delete rest.search_by;
  }
  let searchFilter: any = { ...rest };
  let searchBy = search_by ? search_by : "name" ;
  let serachProps = searchBy.split(',');

  // let filter: any = search
  //   ? { [searchBy]: ILike("%" + search + "%"), ...searchFilter }
  //   : { ...searchFilter };
  // return filter;

  let filters = []

  if(search){
    serachProps.forEach(p => {
      let filterData = {...searchFilter}
      _.set(filterData, p, ILike("%" + search + "%"));
      filters.push(filterData);
    })
    return filters;
  }
  return searchFilter;
};

export const FilterMapperRaw = (
  filter_input: any,
  search_input: SearchInputDto
): Record<string, any> => {
  let { search, search_by } = search_input;
  let { sort_by, sort, ...rest } = filter_input;

  // Extract search from filter_input if passed in it
  if (filter_input?.search) {
    search = filter_input.search;
    delete rest.search;
  }

  if (filter_input?.search_by) {
    search_by = filter_input.search_by;
    delete rest.search_by;
  }

  const searchFields = (search_by || 'name').split(',');

  // Start with other filters like assignedToId, created_at, etc.
  const filterObject: Record<string, any> = { ...rest };

  // If search term exists, apply ILike on each search field
  if (search) {
    for (const field of searchFields) {
      filterObject[field] = ILike(`%${search}%`);
    }
  }

  return filterObject;
};