import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  createQueryBuilder,
  DataSource,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Groups } from "../entities/group.entity";
import { ExceptionTable } from "../entities/exception.entity";
import { FindOperator } from "typeorm";

@Injectable()
export class ExceptionDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private readonly dataSource: DataSource
  ) {}
  @InjectRepository(ExceptionTable)
  private readonly exceptionRepository: Repository<ExceptionTable>;

  async save(payload: ExceptionTable): Promise<ExceptionTable> {
    try {
      return await this.exceptionRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async update(payload: ExceptionTable): Promise<ExceptionTable> {
    try {
      return await this.exceptionRepository.save(payload);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findOne(query: FindOneOptions<ExceptionTable>): Promise<any> {
    try {
      return await this.exceptionRepository.findOne(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async find(query: FindManyOptions<ExceptionTable>): Promise<any> {
    try {
      return await this.exceptionRepository.find(query);
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findWithOutPagination(options: {
    filters?: any;
    order?: { [key: string]: "ASC" | "DESC" };
    search?: string;
  }) {
    try {
      const { filters = {}, order = {}, search = "" } = options;
      const whereClauses: string[] = [
        "exception.is_active = true",
        "exception.is_deleted = false",
      ];
      const params: any[] = [];

      for (const [key, value] of Object.entries(filters)) {
        if (typeof value === "string" || typeof value === "number") {
          whereClauses.push(`exception.${key} = ?`);
          params.push(value);
        } else if (
          typeof value === "object" &&
          value !== null &&
          "id" in value
        ) {
          whereClauses.push(`exception.${key} = ?`);
          params.push(value.id);
        } else if (
          typeof value === "object" &&
          (value as any)["@instanceof"] === Symbol.for("FindOperator")
        ) {
          const operator = value as any;

          if (operator._type === "in") {
            const values = operator._value;
            if (Array.isArray(values) && values.length > 0) {
              const placeholders = values.map(() => "?").join(", ");
              whereClauses.push(`exception.${key} IN (${placeholders})`);
              params.push(...values);
            } else {
              whereClauses.push("1 = 0");
            }
          } else if (operator._type === "between") {
            const [start, end] = operator._value;
            whereClauses.push(`exception.${key} BETWEEN ? AND ?`);
            params.push(start, end);
          }
        }
      }

      // if (search) {
      //   const searchFields = [
      //     "exception.document_name",
      //     "exception.task_id",
      //     // "exception.issue_type",
      //   ];
      //   const likeClause = searchFields
      //     .map((field) => `${field} LIKE ?`)
      //     .join(" OR ");
      //   whereClauses.push(`(${likeClause})`);
      //   searchFields.forEach(() => params.push(`%${search}%`));
      // }

      // const whereSQL = whereClauses.length
      //   ? `WHERE ${whereClauses.join(" AND ")}`
      //   : "";

      // const orderClause = Object.entries(order)
      //   .map(
      //     ([col, dir]) =>
      //       `${col} ${dir.toUpperCase() === "DESC" ? "DESC" : "ASC"}`
      //   )
      //   .join(", ");
      // const orderSQL = orderClause ? `ORDER BY ${orderClause}` : "";

      if (search) {
      const searchFields = [
        "exception.document_name",
        "exception.task_id"
      ];
      const likeClause = searchFields
        .map((field) => `${field} LIKE ?`)
        .join(" OR ");
      whereClauses.push(`(${likeClause})`);
      searchFields.forEach(() => params.push(`%${search}%`));
    }

    const whereSQL = whereClauses.length
      ? `WHERE ${whereClauses.join(" AND ")}`
      : "";

    const orderClause = Object.entries(order)
      .map(
        ([col, dir]) =>
          `${col} ${dir.toUpperCase() === "DESC" ? "DESC" : "ASC"}`
      )
      .join(", ");
    const orderSQL = orderClause ? `ORDER BY ${orderClause}` : "";


      const sql = `
      SELECT
        exception.id AS id,
        exception.created_at,
        exception.document_name,
        assigned_to.account_name AS assigned_to,
        assigned_to.id AS assigned_to_id,
        exception.issue_type,
        exception.is_deadline_missed,
        exception.task_id AS task_id,
        exception.doc_id AS doc_id,
        exception.doc_temp_id AS temp_id,
        exception.type,
        exception.description,
        IF(
          DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at) = 0,
          CONCAT(
            TIMESTAMPDIFF(HOUR, exception.created_at, COALESCE(exception.resolved_at, NOW())),
            'h ',
            MOD(TIMESTAMPDIFF(MINUTE, exception.created_at, COALESCE(exception.resolved_at, NOW())), 60),
            'm'
          ),
          CONCAT(
            DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at),
            'd'
          )
        ) AS duration,
        status.name AS status,
        task.id AS task,
        task_master.task_name AS task_name,
        folder.id AS folder
      FROM
        tbl_exception AS exception
        LEFT JOIN tbl_status AS status ON status.id = exception.statusId
        LEFT JOIN tbl_account AS assigned_to ON assigned_to.id = exception.assignedToId
        LEFT JOIN tbl_task AS task ON task.id = exception.taskId
        LEFT JOIN tbl_folder AS folder ON folder.id = exception.folderId
        LEFT JOIN tbl_task_master AS task_master ON task_master.id = task.taskMasterId
      ${whereSQL}
      ${orderSQL}
    `;

      const data = await this.dataSource.query(sql, params);

      return data;
    } catch (err) {
      throw new CustomError({ code: 11004, error: err?.message });
    }
  }

  async findAndCount(options: {
  pagination: { skip: number; take: number };
  filters?: any;
  order?: { [key: string]: "ASC" | "DESC" };
  search?: string;
}) {
  try {
    const { pagination, filters = {}, order = {}, search = "" } = options;
    const { skip, take } = pagination;

    const whereClauses: string[] = [
      "exception.is_active = true",
      "exception.is_deleted = false",
    ];
    const params: any[] = [];

    for (const [key, value] of Object.entries(filters)) {
      if (typeof value === "string" || typeof value === "number") {
        whereClauses.push(`exception.${key} = ?`);
        params.push(value);
      } else if (
        typeof value === "object" &&
        (value as any)["@instanceof"] === Symbol.for("FindOperator")
      ) {
        const operator = value as any;

        if (operator._type === "in") {
          const values = operator._value;
          if (Array.isArray(values) && values.length > 0) {
            const placeholders = values.map(() => "?").join(", ");
            whereClauses.push(`exception.${key} IN (${placeholders})`);
            params.push(...values);
          } else {
            whereClauses.push("1 = 0"); // prevent any match
          }
        } else if (operator._type === "between") {
          const [start, end] = operator._value;
          whereClauses.push(`exception.${key} BETWEEN ? AND ?`);
          params.push(start, end);
        }
      }
    }

    if (search) {
      const searchFields = [
        "exception.document_name",
        "exception.task_id"
      ];
      const likeClause = searchFields
        .map((field) => `${field} LIKE ?`)
        .join(" OR ");
      whereClauses.push(`(${likeClause})`);
      searchFields.forEach(() => params.push(`%${search}%`));
    }

    const whereSQL = whereClauses.length
      ? `WHERE ${whereClauses.join(" AND ")}`
      : "";

    const orderClause = Object.entries(order)
      .map(
        ([col, dir]) =>
          `${col} ${dir.toUpperCase() === "DESC" ? "DESC" : "ASC"}`
      )
      .join(", ");
    const orderSQL = orderClause ? `ORDER BY ${orderClause}` : "";

    const sql = `
      SELECT
        exception.id AS id,
        exception.created_at,
        exception.document_name,
        assigned_to.account_name AS assigned_to,
        assigned_to.id AS assigned_to_id,
        exception.issue_type,
        exception.is_deadline_missed,
        exception.task_id AS task_id,
        exception.doc_id AS doc_id,
        exception.doc_temp_id AS temp_id,
        exception.type,
        exception.description,
        IF(
          DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at) = 0,
          CONCAT(
            TIMESTAMPDIFF(HOUR, exception.created_at, COALESCE(exception.resolved_at, NOW())),
            'h ',
            MOD(TIMESTAMPDIFF(MINUTE, exception.created_at, COALESCE(exception.resolved_at, NOW())), 60),
            'm'
          ),
          CONCAT(
            DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at),
            'd'
          )
        ) AS duration,
        status.name AS status,
        task.id AS task,
        task_master.task_name AS task_name,
        folder.id AS folder
      FROM
        tbl_exception AS exception
        LEFT JOIN tbl_status AS status ON status.id = exception.statusId
        LEFT JOIN tbl_account AS assigned_to ON assigned_to.id = exception.assignedToId
        LEFT JOIN tbl_task AS task ON task.id = exception.taskId
        LEFT JOIN tbl_folder AS folder ON folder.id = exception.folderId
        LEFT JOIN tbl_task_master AS task_master ON task_master.id = task.taskMasterId
      ${whereSQL}
      ${orderSQL}
      LIMIT ? OFFSET ?
    `;

    params.push(take, skip);

    const data = await this.dataSource.query(sql, params);

    const countSql = `
      SELECT COUNT(*) as total
      FROM tbl_exception AS exception
      LEFT JOIN tbl_account AS assigned_to ON assigned_to.id = exception.assignedToId
      LEFT JOIN tbl_task AS task ON task.id = exception.taskId
      ${whereSQL}
    `;

    const countParams = params.slice(0, -2);
    const countResult = await this.dataSource.query(countSql, countParams);
    const total = Number(countResult[0]?.total || 0);

    return [data, total];
  } catch (err) {
    throw new CustomError({ code: 11004, error: err?.message });
  }
}

  // old findAndCount using FilterMapper instead of new FilterMapperRaw
  // async findAndCount(options: {
  //   pagination: { skip: number; take: number };
  //   filters?: any;
  //   order?: { [key: string]: "ASC" | "DESC" };
  //   search?: string;
  // }) {
  //   try {
  //     const { pagination, filters = {}, order = {}, search = "" } = options;
  //     const { skip, take } = pagination;
  //     console.log('filters: ', filters)
  //     const whereClauses: string[] = [
  //       "exception.is_active = true",
  //       "exception.is_deleted = false",
  //     ];
  //     const params: any[] = [];

  //     for (const [key, value] of Object.entries(filters)) {
  //       if (typeof value === "string" || typeof value === "number") {
  //         whereClauses.push(`exception.${key} = ?`);
  //         params.push(value);
  //       } else if (
  //         typeof value === "object" &&
  //         value !== null &&
  //         "id" in value
  //       ) {
  //         whereClauses.push(`exception.${key} = ?`);
  //         params.push(value.id);
  //       } else if (
  //         typeof value === "object" &&
  //         (value as any)["@instanceof"] === Symbol.for("FindOperator")
  //       ) {
  //         const operator = value as any;

  //         if (operator._type === "in") {
  //           const values = operator._value;
  //           if (Array.isArray(values) && values.length > 0) {
  //             const placeholders = values.map(() => "?").join(", ");
  //             whereClauses.push(`exception.${key} IN (${placeholders})`);
  //             params.push(...values);
  //           } else {
  //             whereClauses.push("1 = 0");
  //           }
  //         } else if (operator._type === "between") {
  //           const [start, end] = operator._value;
  //           whereClauses.push(`exception.${key} BETWEEN ? AND ?`);
  //           params.push(start, end);
  //         }
  //       }
  //     }

  //     if (search) {
  //       const searchFields = [
  //         "exception.document_name",
  //         "exception.task_id"
  //         // "exception.issue_type",
  //       ];
  //       const likeClause = searchFields
  //         .map((field) => `${field} LIKE ?`)
  //         .join(" OR ");
  //       // Group the search conditions and AND it with existing filters
  //       whereClauses.push(`(${likeClause})`);
  //       searchFields.forEach(() => params.push(`%${search}%`));
  //     }

  //     const whereSQL = whereClauses.length
  //       ? `WHERE ${whereClauses.join(" AND ")}`
  //       : "";

  //     const orderClause = Object.entries(order)
  //       .map(
  //         ([col, dir]) =>
  //           `${col} ${dir.toUpperCase() === "DESC" ? "DESC" : "ASC"}`
  //       )
  //       .join(", ");
  //     const orderSQL = orderClause ? `ORDER BY ${orderClause}` : "";

  //     const sql = `
  //     SELECT
  //       exception.id AS id,
  //       exception.created_at,
  //       exception.document_name,
  //       assigned_to.account_name AS assigned_to,
  //       assigned_to.id AS assigned_to_id,
  //       exception.issue_type,
  //       exception.is_deadline_missed,
  //       exception.task_id AS task_id,
  //       exception.doc_id AS doc_id,
  //       exception.doc_temp_id AS temp_id,
  //       exception.type,
  //       exception.description,
  //       IF(
  //         DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at) = 0,
  //         CONCAT(
  //           TIMESTAMPDIFF(HOUR, exception.created_at, COALESCE(exception.resolved_at, NOW())),
  //           'h ',
  //           MOD(TIMESTAMPDIFF(MINUTE, exception.created_at, COALESCE(exception.resolved_at, NOW())), 60),
  //           'm'
  //         ),
  //         CONCAT(
  //           DATEDIFF(COALESCE(exception.resolved_at, NOW()), exception.created_at),
  //           'd'
  //         )
  //       ) AS duration,
  //       status.name AS status,
  //       task.id AS task,
  //       task_master.task_name AS task_name,
  //       folder.id AS folder
  //     FROM
  //       tbl_exception AS exception
  //       LEFT JOIN tbl_status AS status ON status.id = exception.statusId
  //       LEFT JOIN tbl_account AS assigned_to ON assigned_to.id = exception.assignedToId
  //       LEFT JOIN tbl_task AS task ON task.id = exception.taskId
  //       LEFT JOIN tbl_folder AS folder ON folder.id = exception.folderId
  //       LEFT JOIN tbl_task_master AS task_master ON task_master.id = task.taskMasterId
  //     ${whereSQL}
  //     ${orderSQL}
  //     LIMIT ? OFFSET ?
  //   `;

  //   console.log('sql: ', sql)

  //     params.push(take, skip);

  //     const data = await this.dataSource.query(sql, params);

  //     const countSql = `
  //     SELECT COUNT(*) as total
  //     FROM tbl_exception AS exception
  //     LEFT JOIN tbl_account AS assigned_to ON assigned_to.id = exception.assignedToId
  //     LEFT JOIN tbl_task AS task ON task.id = exception.taskId
  //     ${whereSQL}
  //   `;
  //     const countParams = params.slice(0, -2);
  //     const countResult = await this.dataSource.query(countSql, countParams);
  //     const total = Number(countResult[0]?.total || 0);

  //     return [data, total];
  //   } catch (err) {
  //     throw new CustomError({ code: 11004, error: err?.message });
  //   }
  // }
}
