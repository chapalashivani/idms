import { Injectable } from '@nestjs/common';
import { DivisionDbService } from 'src/common/db-services/division.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { DivisionActiveOrInactveDto, DivisionCreationDTO } from './dto/division.dto';
import { Division } from 'src/common/entities/division.entity';
import { DivisionAccountsDto, DivisionListResponseDto } from './types/divisionResponse.type';
import { plainToInstance } from 'class-transformer';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';
import { PaginationResponse } from 'src/utility/search/pagination.response';
import { DepartmentDbService } from 'src/common/db-services/department.db-service';
import { Between, In, Like, Not } from 'typeorm';
import { Department } from 'src/common/entities/department.entity';
import { TeamDbService } from 'src/common/db-services/team.db-service';
import { FolderType } from 'src/common/entities/folder-type.entity';
import { EntitySettingsTableDbService } from 'src/common/db-services/entity-settings.db-service';
import { EntitySettingsTable } from 'src/common/entities/entity-settings.entity';
import { startOfDay, endOfDay, sub } from 'date-fns';
import { DivisionAccountsTable } from 'src/common/entities/division-accounts.entity';
import { Status } from 'src/utility/constants.utils';
import { TaskTableDbService } from 'src/common/db-services/task.db-service';
import { DivisionAccountsTableDbService } from 'src/common/db-services/division-account.db-service';
import { StepsTableDbService } from 'src/common/db-services/steps.db-service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditType } from 'src/common/entities/audit.entity';
import { AccountDbService } from 'src/common/db-services/account.db-service';
@Injectable()
export class DivisionService {
    constructor(
        private readonly divisionDbService: DivisionDbService,
        private readonly departmentDbService: DepartmentDbService,
        private readonly i18n: I18nIdmsService,
        private readonly teamDbService: TeamDbService,
        private readonly entityDbService: EntitySettingsTableDbService,
        private readonly taskTableDbService: TaskTableDbService,
        private readonly divisionAccountsTableDbService: DivisionAccountsTableDbService,
        private readonly stepDbService: StepsTableDbService,
        private eventEmitter: EventEmitter2,
        private readonly accountDbService: AccountDbService,
    ) { }

    async createDivision(req, res, body: DivisionCreationDTO): Promise<any> {
        try {

            const departments = await this.departmentDbService.findOne({
                where: {
                    id: body.department,
                    is_active: true,
                    is_deleted: false
                }
            });

            if (!departments) {
                throw new CustomError({ code: 11002, source: "Drawer" })
            }

            const existingDivision = await this.divisionDbService.findOne({
                where: {
                    division_name: body.division_name,
                    department: {
                        id: body.department,
                    },
                    file_type: {
                        id: body.file_type,
                    },
                    division_code: body.division_code,
                    is_deleted: false
                },
                relations: ['department', 'file_type'],
            });

            if (existingDivision) {
                throw new CustomError({ code: 11015, source: body.division_name })
            }

            const allVersions = await this.divisionDbService.find({
                where: {
                    department: { id: body.department },
                    file_type: { id: body.file_type },
                    division_code: body.division_code,
                    is_active: true,
                    is_deleted: false
                },
                select: ['version']  // Ensure 'version' is included
            });

            let newVersion = "1.0";
            let isActive = true;

            if (allVersions.length > 0) {
                const sorted = allVersions
                    .map(d => d.version)
                    .filter(v => /^\d+\.\d+$/.test(v)) // safety
                    .map(v => {
                        const [major, minor] = v.split('.').map(Number);
                        return { major, minor };
                    })
                    .sort((a, b) => (a.major - b.major) || (a.minor - b.minor));

                const last = sorted[sorted.length - 1];
                let nextMajor = last.major;
                let nextMinor = last.minor + 1;

                if (nextMinor > 9) {
                    nextMajor += 1;
                    nextMinor = 0;
                }

                newVersion = `${nextMajor}.${nextMinor}`;
                isActive = false;
            }

            let divisionBind = await new Division().bind({
                ...body,
                created_by: req?.user?.id,
                version: newVersion,
                is_active: isActive,
                departments: new Department().bind({ id: body?.department }),
                file_type: new FolderType().bind({ id: body?.file_type }),
                accounts: body?.users.map((d) => {
                    return new DivisionAccountsTable().bind({
                        account: d.id,
                        is_admin: d.is_admin,
                        created_by: req?.user?.id,
                    });
                }),
            });
            const createDivision = await this.divisionDbService.save(divisionBind);
            let audit_message = await this.i18n.handleAudit(
                {
                    actions: "division_created", division_name: createDivision.division_name
                }, "en"
            );
            this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: req?.user.id,
                audit_type: AuditType.DEPARTMENT,
                color_code: audit_message["color_code"]
            });

            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Department' }, "en", {
                        id: createDivision?.id,
                        version: newVersion,
                        is_active: isActive
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async activeInactive(req, res, body: DivisionActiveOrInactveDto): Promise<any> {
        try {

            const existingDivision = await this.divisionDbService.findOne({
                where: { id: body.division_id },
                relations: ['department', 'file_type']
            });

            if (!existingDivision) {
                throw new CustomError({ code: 11002, source: 'Division' });
            }

            const currentlyActiveDivision = await this.divisionDbService.findOne({
                where: {
                    is_active: true,
                    is_deleted: false,
                    department: { id: existingDivision.department.id },
                    file_type: { id: existingDivision.file_type.id },
                    division_code: existingDivision.division_code
                },
                relations: ['department', 'file_type']
            });

            const taskWithDivisions = await this.taskTableDbService.find({
                where: {
                    division: { id: currentlyActiveDivision.id },
                    is_active: true,
                    is_deleted: false
                },
                relations: ['status']
            });

            const hasIncompleteTask = taskWithDivisions.some(
                (task: any) => task.status?.name !== Status.COMPLETED
            );

            if (hasIncompleteTask) {
                throw new CustomError({ code: 110054, source: `Currently active department ${currentlyActiveDivision.division_name} of version: ${currentlyActiveDivision.version}` });
            }

            if (currentlyActiveDivision && currentlyActiveDivision.id !== existingDivision.id) {
                const deactivationBind = await new Division().bind({
                    id: currentlyActiveDivision.id,
                    is_active: false,
                    updated_by: req?.user?.id
                });
                await this.divisionDbService.save(deactivationBind);
            }

            const activationBind = await new Division().bind({
                id: existingDivision.id,
                is_active: true,
                updated_by: req?.user?.id
            });

            await this.divisionDbService.save(activationBind);


            // updating entities with old active version to new active version
            if (currentlyActiveDivision && currentlyActiveDivision.id !== existingDivision.id) {
                const oldEntities = await this.entityDbService.find({
                    where: {
                        division: { id: currentlyActiveDivision.id },
                        is_deleted: false
                    },
                    relations: ['division']
                });

                for (const entity of oldEntities) {
                    const updatedEntityBind = new EntitySettingsTable().bind({
                        id: entity.id,
                        division: new Division().bind({ id: existingDivision.id }),
                        updated_by: req?.user?.id
                    });
                    await this.entityDbService.save(updatedEntityBind)
                }
            }

            let audit_message = await this.i18n.handleAudit(
                {
                    actions: "division_deactivated", division_name: currentlyActiveDivision.division_name
                }, "en"
            );
            this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: req?.user.id,
                audit_type: AuditType.DEPARTMENT,
                color_code: audit_message["color_code"]
            });

            let audit_message1 = await this.i18n.handleAudit(
                {
                    actions: "division_activated", division_name: existingDivision.division_name
                }, "en"
            );
            this.eventEmitter.emit('event.data.audit', {
                action: audit_message1["message"],
                created_by: req?.user.id,
                audit_type: AuditType.DEPARTMENT,
                color_code: audit_message1["color_code"]
            });

            return res.status(200).send(
                this.i18n.handleSuccess({ actions: 'update', source: 'Division' }, 'en', {
                    id: existingDivision.id
                })
            );

        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, 'en'))
        }
    }

    async getDivision(req, res): Promise<any> {
        try {

            const findDivision = await this.divisionDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false }, relations: ['created_by', 'department', 'file_type', 'accounts.account'] })

            if (!findDivision) {
                throw new CustomError({ code: 11002, source: "Division" });
            }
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
            filter_input.is_active = true;
            filter_input.is_deleted = false;
            filter_input.search_by = "division_name";
            if (filter_input?.department) {
                filter_input.department = {
                    id: filter_input?.department
                }
                // delete filter_input?.department
            }
            if (filter_input?.file_type) {
                filter_input.file_type = {
                    id: filter_input?.file_type
                }
                // delete filter_input?.department
            }
            if (filter_input?.created_by) {
                filter_input.created_by = {
                    id: filter_input?.created_by
                }
            }
            if (filter_input?.start_date && filter_input?.end_date) {
                filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
                delete filter_input.start_date;
                delete filter_input.end_date;
            }
            const filters = FilterMapper(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter: any = {
                where: filters,
                skip,
                take,
                order,
                relations: filter_input?.id ? ["created_by", 'department', 'file_type', 'accounts.account'] : ["created_by", 'department', 'file_type'],
            };
            const [data, total] =
                await this.divisionDbService.findAndCount(searchFilter);

            // const transformedData = data.map(division => ({
            //     ...plainToInstance(DivisionListResponseDto, division, { excludeExtraneousValues: true }),
            //     team_count: division.teams ? division.teams.length : 0  // Count teams for each division
            // }));
            const transformedData = plainToInstance(DivisionListResponseDto, data, {
                excludeExtraneousValues: true,
              });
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

    async activeInactiveDivisionList(req, res, param: SearchInputDto, body) {
        try {
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            // filter_input.is_active=true;
            filter_input.is_deleted = false;
            filter_input.search_by = "division_name";
            if (filter_input?.department) {
                filter_input.department = {
                    id: filter_input?.department
                }
                // delete filter_input?.department
            }
            if (filter_input?.file_type) {
                filter_input.file_type = {
                    id: filter_input?.file_type
                }
                // delete filter_input?.department
            }
            if (filter_input?.created_by) {
                filter_input.created_by = {
                    id: filter_input?.created_by
                }
            }
            if (filter_input?.start_date && filter_input?.end_date) {
                filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
                delete filter_input.start_date;
                delete filter_input.end_date;
            }
            const filters = FilterMapper(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter: any = {
                where: filters,
                skip,
                take,
                order,
                relations: filter_input?.id ? ["created_by", 'department', 'file_type', 'accounts.account'] : ["created_by", 'department', 'file_type'],
            };
            const [data, total] =
                await this.divisionDbService.findAndCount(searchFilter);

            // const transformedData = data.map(division => ({
            //     ...plainToInstance(DivisionListResponseDto, division, { excludeExtraneousValues: true }),
            //     team_count: division.teams ? division.teams.length : 0  // Count teams for each division
            // }));
            const transformedData = plainToInstance(DivisionListResponseDto, data, {
                excludeExtraneousValues: true,
              });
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


    async deleteDivision(req, res): Promise<any> {
        try {
            const division = await this.divisionDbService.findOne({ where: { id: req?.params.id, is_deleted: false } })
            if (!division) {
                throw new CustomError({ code: 11002, source: "Department" });
            }

            if (division.is_active === true) {
                throw new CustomError({ code: 110048 })
            }

            // const team = await this.teamDbService.findOne({
            //     where: { division: { id: req?.params.id } },
            //     relations: ["team_member", "team_member.account", "division"],
            // });
            // if (team) {
            //     throw new CustomError({ code: 110045});
            // }

            const linkedTasks = await this.taskTableDbService.find({
                where: {
                    division: { id: req.params.id },
                    is_deleted: false,
                    is_active: true,
                },
                relations: ["status"],
            });

            const hasIncompleteTask = linkedTasks.some(
                (task: any) => task.status?.name !== Status.COMPLETED
            );

            if (hasIncompleteTask) {
                throw new CustomError({ code: 110053, source: "Department" });
            }

            const divisionBind = new Division().bind({
                id: req.params.id,
                is_active: false,
                is_deleted: true,
                deleted_by: req?.user?.id,
                deleted_at: new Date()
            })
            const savedDivision = await this.divisionDbService.save(divisionBind)

            let audit_message = await this.i18n.handleAudit(
                {
                    actions: "division_deleted", division_name: division.division_name
                }, "en"
            );
            this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: req?.user.id,
                audit_type: AuditType.DEPARTMENT,
                color_code: audit_message["color_code"]
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "deleted", source: 'Department' }, "en", {
                        id: savedDivision?.id,
                    })
                );
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async listUserByDivision(req, res, param: SearchInputDto, body): Promise<any> {
        try {
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.is_active = true;
            filter_input.is_deleted = false;
            filter_input.search_by = "division_name";

            const commonDivisions = await this.divisionDbService.findOne({
                where: {
                    accounts: {
                        account: {
                            id: req?.user?.id
                        }
                    },
                    is_common:true,
                    is_active: true,
                    is_deleted: false
                },
                relations: ["accounts"],
            });
            if(!commonDivisions) {
                const adminDivisions = await this.divisionDbService.findOne({
                    where: {
                        accounts: {
                            account: {
                                id: req?.user?.id
                            },
                            is_admin: true
                        },
                        is_active: true,
                        is_deleted: false
                    },
                    relations: ["accounts"],
                });

                if (!adminDivisions) {
                    filter_input.accounts = {
                        account: {
                            id: req?.user?.id
                        }
                    }
                }
            }
            
            
            if (filter_input?.department) {
                filter_input.department = {
                    id: filter_input?.department
                }
                // delete filter_input?.department
            }
            if (filter_input?.file_type) {
                filter_input.file_type = {
                    id: filter_input?.file_type
                }
                // delete filter_input?.department
            }
            if (filter_input?.created_by) {
                filter_input.created_by = {
                    id: filter_input?.created_by
                }
            }
            if (filter_input?.start_date && filter_input?.end_date) {
                filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
                delete filter_input.start_date;
                delete filter_input.end_date;
            }
            const filters = FilterMapper(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter: any = {
                where: filters,
                skip,
                take,
                order,
                relations: filter_input?.id ? ["created_by", 'department', 'file_type', 'accounts.account'] : ["created_by", 'department', 'file_type'],
            };
            const [data, total] =
                await this.divisionDbService.findAndCount(searchFilter);

            // const transformedData = data.map(division => ({
            //     ...plainToInstance(DivisionListResponseDto, division, { excludeExtraneousValues: true }),
            //     team_count: division.teams ? division.teams.length : 0  // Count teams for each division
            // }));
            const transformedData = plainToInstance(DivisionListResponseDto, data, {
                excludeExtraneousValues: true,
              });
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

    async editDivisionUsers(req, res, body): Promise<any> {
        try {
            const divison = await this.divisionDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false }, relations: ["accounts.account"] })
            if (!divison) {
                throw new CustomError({ code: 11002, source: "Department" });
            }

            const checkingUsers = await this.accountDbService.find({
                where: { id: In(body?.users.map(i => i.id)) },
            });
            if (checkingUsers.length !== body?.users?.length) {
                throw new CustomError({ code: 11002, source: "Users Ids" });
            }

            const updatedUsernames = checkingUsers.map((user) => user.user_name);

            const currentUsernames = divison.accounts.map((user) => user.account.user_name);

            const usersAdded = updatedUsernames.filter(username => !currentUsernames.includes(username));
            const usersRemoved = currentUsernames.filter(username => !updatedUsernames.includes(username));

            const divisionUserBind = await new Division().bind({
                ...divison,
                accounts: body?.users.map((d) => {
                    return new DivisionAccountsTable().bind({
                        account: d.id,
                        is_admin: d.is_admin,
                        created_by: req?.user?.id,
                    });
                }),
            })

            const savedDivision = await this.divisionDbService.save(divisionUserBind);

            let audit_message = await this.i18n.handleAudit(
                {
                    actions: "division_updated", division_name: divison.division_name
                }, "en"
            );
            if (usersAdded.length > 0) {
                let added_user = await this.i18n.handleAudit(
                    {
                        actions: "division_updated_added_user", usersAdded: usersAdded.join(', ')
                    }, "en"
                );
                audit_message["message"] += ` ${added_user["message"]}`
            }

            if (usersRemoved.length > 0) {
                let removed_user = await this.i18n.handleAudit(
                    {
                        actions: "division_updated_removed_user", usersRemoved: usersRemoved.join(', ')
                    }, "en"
                );
                audit_message["message"] += ` ${removed_user["message"]}`
            }

            this.eventEmitter.emit("event.data.audit", {
                action: audit_message["message"],
                created_by: req?.user,
                audit_type: AuditType.DEPARTMENT,
                color_code: audit_message["color_code"]
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "update", source: 'Department users' }, "en", {
                        id: savedDivision?.id,
                    })
                );
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async DocumentAccountsList(req, res, param: SearchInputDto, body) {
        try {
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "account.account_name";

            if (filter_input.division) {
                filter_input.division = {
                    id: filter_input.division,
                    is_active: true,
                    is_deleted: false
                }
            }

            if (filter_input.document) {
                filter_input.account = {
                    groups: {
                        is_deleted: false,
                        roles: {
                            is_active: true,
                            is_deleted: false,
                            permissions: {
                                entity_setting: {
                                    id: filter_input.document
                                },
                                permission_name: Like('%:view%')
                            }
                        }
                    }
                }
                delete filter_input.document;
            }
            const filters = FilterMapper(filter_input, param);
            const { skip, take } = pagination;

            const searchFilter: any = {
                where: filters,
                skip,
                take,
                order,
                relations: ["division", "account"]
            };
            const [data, total] =
                await this.divisionAccountsTableDbService.findAndCount(searchFilter);
            const transformedData = plainToInstance(DivisionAccountsDto, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess(
                        { actions: "retrived", source: "Account" },
                        "en",
                        PaginationResponse(send_data)
                    )
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async checkUserBeforeRemove(req, res): Promise<any> {
        try {
            const body = req?.body;
            let account = await this.accountDbService.findOne({
                where: { id: body?.user,is_active:true,is_deleted:false }
              });
        
              if (!account) {
                throw new CustomError({ code: 11002, source: "Account" });
              }
              let where;
            if(body?.type == 'division') {
                where = {
                    assigned_to: {
                        id:body?.user
                    },
                    status:{
                        name: Not(Status.COMPLETED)
                    },
                    division:{
                        id:body?.division
                    },
                    is_active: true,
                    is_deleted: false
                }
            } else {
                where = {
                    assigned_to: {
                        id:body?.user
                    },
                    status:{
                        name: Not(Status.COMPLETED)
                    },
                    step:{
                        id:body?.step
                    },
                    is_active: true,
                    is_deleted: false
                }
            }
            const usersWithTasks = await this.taskTableDbService.find({
                where:where
            });

            if (usersWithTasks.length > 0) {
                throw new CustomError({
                    code: body?.type == 'division' ? 110056 : 110057
                });
            }

            if(body?.type == 'division') {
                const usersWithStep = await this.stepDbService.find({
                    where: {
                        accounts: {
                            id:body?.user
                        },
                        division:{
                            id:body?.division
                        },
                        is_active: true,
                        is_deleted: false
                    },
                });
    
                if (usersWithStep.length > 0) {
                    throw new CustomError({
                        code: 110058
                    });
                }
            }
            

            return res
            .status(200)
            .send(
                this.i18n.handleSuccess({ actions: "retrived", source: 'Account' }, "en", account)
            );
        }catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
}
