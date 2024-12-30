import { SearchInputDto } from "./search.input.dto";
export declare const PaginationMapper: (paginateInput: SearchInputDto) => {
    page: number;
    take: number;
    skip: number;
};
