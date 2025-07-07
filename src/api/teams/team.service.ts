import { Injectable } from "@nestjs/common";
import { TeamDbService } from "src/common/db-services/team.db-service";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { TeamMemberDbService } from "src/common/db-services/team-member.db-service";
import { DivisionDbService } from "src/common/db-services/division.db-service";
import { TeamTable } from "src/common/entities/team.entity";
import { TeamMemberTable } from "src/common/entities/team-members.entity";
import { access } from "fs";
import { In, Not } from "typeorm";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { TeamResponseDto } from "./types/teamResponse.type";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { AccountDbService } from "src/common/db-services/account.db-service";

@Injectable()
export class TeamService {
  constructor(
    private readonly teamDbService: TeamDbService,
    private readonly i18n: I18nIdmsService,
    private readonly teamMemberDbService: TeamMemberDbService,
    private readonly divisionDbService: DivisionDbService,
    private readonly accountDbService: AccountDbService,
  ) {}

  async createTeam(req, res, body) {
    const user = req?.user;
    try {
      const validate = await this.teamDbService.findOne({
        where: {
          division: { id: body.division },
          is_active: true,
          is_deleted: false
        }
      });

      if (validate) {
        throw new CustomError({ code: 110046, source: 'Team' });
      }
      // let existingUser;
      // for (const user of body.users) {
      //   existingUser = await this.teamMemberDbService.findOne({
      //     where: {
      //       account: { id: user.id },
      //       is_active: true,
      //       is_deleted: false,
      //     },
      //     relations: ["account"],
      //   });
      // }
      // if (existingUser) {
      //   throw new CustomError({
      //     code: 110041,
      //     source: `${existingUser.account.account_name} user`,
      //   });
      // }

      // const findUsers = await this.accountDbService.find({ where: { id: In(body.users), is_active: true, is_deleted: false } })

      // const invalidUserIds = body?.users.filter(id => !findUsers.map(i => i.id).includes(id));
      // if (invalidUserIds.length) {
      //   throw new Error(`Invalid User are ${invalidUserIds}`);
      // }
      const division = await this.divisionDbService.findOne({
        where: { id: body.division, is_active: true },
      });
      if (!division) {
        throw new CustomError({ code: 11002, source: "Division" });
      }
      const teamBind = new TeamTable().bind({
        team_name: body.team_name,
        division: division.id,
        user_count: body.users.length,
        created_by: user?.id,
        team_member: body?.users.map((d) => {
          return new TeamMemberTable().bind({
            account: d.id,
            is_admin: d.is_admin,
            created_by: req?.user?.id,
          });
        }),
      });
      const savedTeam = await this.teamDbService.save(teamBind);

      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: "Team" }, "en",{ id:savedTeam?.id})
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getTeam(req, res, id) {
    try {
      const team = await this.teamDbService.findOne({
        where: { id: id },
        relations: ["team_member", "team_member.account", "division"],
      });
      if (!team) {
        throw new CustomError({ code: 11002, source: "Team" });
      }
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Team" },
          "en",
          plainToInstance(TeamResponseDto, team, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateTeam(req, res, id, body) {
    try {
      const team = await this.teamDbService.findOne({
        where: { id },
        relations: ["team_member"],
      });
      if (!team) {
        throw new CustomError({ code: 11002, source: "Team" });
      }

      if (body?.team_name) {
        const checkTeamName = await this.teamDbService.findOne({ where: { team_name: body?.team_name, id: Not(req?.params?.id), division: { id: body?.division }, is_active: true, is_deleted: false } })
        if (checkTeamName) {
          throw new CustomError({ code: 11015, source: body?.step_name })
        }
      }
      // let existingUser;
      // for (const user of body.users) {
      //   existingUser = await this.teamMemberDbService.findOne({
      //     where: {
      //       account: { id: user.id },
      //       team: { id: Not(id) },
      //       is_active: true,
      //       is_deleted: false,
      //     },
      //     relations: ["account"],
      //   });
      // }
      // if (existingUser) {
      //   throw new CustomError({
      //     code: 110041,
      //     source: `${existingUser.account.account_name} user`,
      //   });
      // }
      if(team) {
        await this.teamMemberDbService.delete({ team: { id: id } });
      }
      const teamBind = new TeamTable().bind({
        id: id,
        ...body,
        user_count: body.users.length,
        created_by: req?.user?.id,
        updated_by: req?.user?.id,
        team_member: body?.users.map((d) => {
          return new TeamMemberTable().bind({
            account: d.id,
            is_admin: d.is_admin,
            created_by: req?.user?.id,
            updated_by: req?.user?.id,
          });
        }),
      });
      const updatedTeam = await this.teamDbService.save(teamBind);
      // if (body.users) {
      //   const existingMembers = await this.teamMemberDbService.find({
      //     where: { team: { id } },
      //     relations: ["account"],
      //   });
      //   const existingMemberIds = existingMembers.map(
      //     (member) => member.account.id
      //   );
      //   const newMemberIds = body.users.map((user) => user.id);

      //   const membersToAdd = body.users.filter(
      //     (user) => !existingMemberIds.includes(user.id)
      //   );

      //   const membersToRemove = existingMembers.filter(
      //     (member) => !newMemberIds.includes(member.account.id)
      //   );

      //   let membersBind = [];
      //   if (membersToAdd.length > 0) {
      //     for (const user of membersToAdd) {
      //       membersBind.push(
      //         new TeamMemberTable().bind({
      //           team: team,
      //           account: user.id,
      //           is_admin: user.is_admin,
      //         })
      //       );
      //     }
      //   }

      //   if (membersToRemove.length > 0) {
      //     for (const user of membersToRemove) {
      //       membersBind.push(
      //         new TeamMemberTable().bind({
      //           ...user,
      //           team: null,
      //           is_active: false,
      //           is_deleted: true,
      //           deleted_at: new Date(),
      //         })
      //       );
      //     }
      //   }
      //   await this.teamMemberDbService.saveMultiple(membersBind);
      // }
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "update", source: "Team" }, "en", {
          id:updatedTeam?.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getTeamsList(req, res, param, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.is_active = true;
      filter_input.search_by = "team_name"

      if (filter_input?.created_by) {
        filter_input.created_by = {
          id: filter_input?.created_by,
        };
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["division", "created_by","team_member","team_member.account"],
      };
      const [data, total] = await this.teamDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(TeamResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Teams" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteTeam(req, res, id): Promise<any> {
    try {
      const team = await this.teamDbService.findOne({
        where: { id },
        relations: ["team_member"],
      });
      if (!team) {
        throw new CustomError({ code: 11002, source: "Team" });
      }
      const teamBind = new TeamTable().bind({
        id: id,
        is_active: false,
        is_deleted: true,
        deleted_at: new Date(),
        deleted_by:req?.user?.id,
      });
      await this.teamDbService.save(teamBind);

      const teamMembers = await this.teamMemberDbService.find({
        where: { team: { id: id }, is_active: true, is_deleted: false },
      });

      let teamMemberBind = [];
      for (const member of teamMembers) {
        teamMemberBind.push(
          new TeamMemberTable().bind({
            id: member.id,
            is_active: false,
            is_deleted: true,
            deleted_at: new Date(),
            deleted_by:req?.user?.id
          })
        );
      }
      await this.teamMemberDbService.saveMultiple(teamMemberBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "deleted", source: "Team" }, "en")
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async teamMembersByDivision(req,res):Promise<any>{
    try{
      const {body,query}=req
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "account.account_name";
      filter_input.is_deleted = false;
      filter_input.is_active = true;
      if (filter_input?.createdById) {
        filter_input.created_by = {
          id: filter_input?.createdById,
        };
        delete filter_input.createdById;
      }
      if (filter_input?.division) {
        filter_input.team = {
          division: {
            id: filter_input.division
          }
        };
        delete filter_input.division;
      }
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters ,
        skip,
        take,
        order,
        relations: ["account", "created_by"],
      };
      const [data, total] = await this.teamMemberDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Team Members" },
          "en",
         PaginationResponse(send_data)
        )
      );
      
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
