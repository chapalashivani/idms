import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { RolePermissionEntity } from "./entity/permission.entity";
import { Repository } from "typeorm";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { PaginationResponse } from "src/utility/pagination.response";
import { PermissionResponseDto } from "./types/permissionResposne.type";

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>
  ) {}

	async listPermissions(paginationDto: PaginationDto, searchInputDto: SearchInputDto) {
    const pagination = paginationDto.paginationMapper();
    const { skip, take } = pagination;
    const filterInput = searchInputDto?.filter;
    const filter = FilterMapper(filterInput, searchInputDto);
    const queryOptions = {
      where: filter,
      skip,
      take,
      order: paginationDto.orderMapper(),
      withDeleted: false,
    };

    const [data, total] = await this.rolePermissionRepository.findAndCount(queryOptions);

    const transformedData = plainToInstance(PermissionResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }
}
