import { SearchInputDto } from "./search.input.dto";
export const PaginationMapper = (paginateInput: SearchInputDto) => {
  let { page, per_page } = paginateInput;
  const skip =
    parseInt(page) > 1 ? (parseInt(page) - 1) * parseInt(per_page) : 0;
  return {
    page: parseInt(page) || 1,
    take: parseInt(per_page) || 10,
    skip: skip,
  };
};
