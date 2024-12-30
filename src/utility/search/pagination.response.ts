import { SearchInputDto } from "./search.input.dto";

export const PaginationResponse = (output: any) => {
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

// export const checkSearchIsEmpty = function (params: SearchInputDto, filter) {
//   let isEmpty = false;
//   if ((typeof params === 'object' && Object.keys(params).includes('search') && !filter.search) || (typeof filter === 'object' && Object.keys(filter).includes('search') && !filter.search)) isEmpty = true;
//   if (isEmpty) throw new Error('Search should not be empty')
// }
