import { Injectable } from '@nestjs/common';
import { DivisionDbService } from 'src/common/db-services/division.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { DivisionCreationDTO, DivisionUpdateDTO } from './dto/division.dto';
import { Division } from 'src/common/entities/division.entity';
import { DivisionListResponseDto } from './types/divisionResponse.type';
import { plainToInstance } from 'class-transformer';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';
import { PaginationResponse } from 'src/utility/search/pagination.response';
import { ILike, Like } from 'typeorm';

@Injectable()
export class DivisionService {
    constructor(
        private readonly divisionDbService: DivisionDbService,
        private readonly i18n: I18nIdmsService
    ) { }

    async createDivision(req, res, body: DivisionCreationDTO): Promise<any> {
        try {

            let divisionBind = await new Division().bind({
                ...body,
                created_by: req?.user?.id
            });
            const createDivision = await this.divisionDbService.save(divisionBind);


            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Department' }, "en", {
                        id: createDivision?.id,
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async updateDivision(req, res, body: DivisionUpdateDTO): Promise<any> {
        try {
            const findDivision = await this.divisionDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false } })

            if (!findDivision) {
                throw new CustomError({ code: 11002, source: "Department" });
            }

            let divisionBind = await new Division().bind({
                ...body,
                id: req?.params.id,
                updated_by: req?.user?.id
            });
            const updateDivision = await this.divisionDbService.save(divisionBind);
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "update", source: 'Department' }, "en", {
                        id: updateDivision?.id,
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async getDivision(req, res): Promise<any> {
        try {
            const findDivision = await this.divisionDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false }, relations: ['created_by'] })
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "retrived", source: 'Department' }, "en", plainToInstance(DivisionListResponseDto, findDivision))
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async listDivisions(req, res, param: SearchInputDto, body) {
        try {
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "division_name";
            const filters = FilterMapper(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter: any = {
                where: filters,
                skip,
                take,
                order,
                relations: ["created_by","teams"],
            };
            const [data, total] =
                await this.divisionDbService.findAndCount(searchFilter);

                const transformedData = data.map(division => ({
                    ...plainToInstance(DivisionListResponseDto, division, { excludeExtraneousValues: true }),
                    team_count: division.teams ? division.teams.length : 0  // Count teams for each division
                }));

            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess(
                        { actions: "retrived", source: "Department" },
                        "en",
                        PaginationResponse(send_data)
                    )
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async listAllDivisions(req, res): Promise<any> {
        try {
            const result = await this.divisionDbService.findAll();
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: "retrived", source: "Department" },
                    "en",
                    plainToInstance(DivisionListResponseDto, result, {
                        excludeExtraneousValues: true,
                    })
                )
            );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async deleteDivision(req,res):Promise<any>{
        try{
          const division=await this.divisionDbService.findOne({where:{id:req?.params.id,is_active:true,is_deleted:false}})
          if(!division){
            throw new CustomError({ code: 11002, source: "Division" });
          }
          const divisionBind= new Division().bind({
            id:req.params.id,
            is_active:false,
            is_deleted:true,
            deleted_by: req?.user?.id,
            deleted_at: new Date()
          })
        const savedDivision=  await this.divisionDbService.save(divisionBind)
          return res
            .status(200)
            .send(
              this.i18n.handleSuccess({actions:"deleted",source:'Division'}, "en", {
                id: savedDivision?.id,
              })
            );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
      }

    async listUsersByDivision(req,res):Promise<any>{
        try{
            const {query}=req
            const whereCondition: any = {
                id: req?.body.division_id,
                is_active: true,
                is_deleted: false,
              };
          
              if (query?.search) {
                whereCondition.teams = {
                  teamMember: {
                    account: {
                      account_name: ILike(`%${query.search}%`)
                    }
                  }
                };
              }
            const divisionData: Division = await this.divisionDbService.findOne({
                where: whereCondition,
                relations: ['teams', 'teams.teamMember', 'teams.teamMember.account']
            });
          
          if(!divisionData){
            throw new CustomError({ code: 11002, source: "Division" });
          }
          return res
          .status(200)
          .send(
              this.i18n.handleSuccess({ actions: "retrived", source: 'Divisison' }, "en", 
                divisionData
              )
          );    
        }
        catch(e){
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

 
}
