import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskTable } from "../entities/task.entity";
import { Repository, DataSource } from "typeorm";
import { FileProcessingInfo } from "../entities/file-processing-info.entity";
import { Status } from "src/utility/constants.utils";
import { Operation } from "../entities/task-history.entity";

@Injectable()
export class DashboardDbService {
  constructor(
    private readonly i18n: I18nIdmsService,
    private readonly dataSource: DataSource,
    @InjectRepository(TaskTable)
    private readonly divisionRepository: Repository<TaskTable>,
    @InjectRepository(FileProcessingInfo)
    private readonly fileProcessingInfoRepository: Repository<FileProcessingInfo>
  ) {}

  async documentStatus(startDate: Date, endDate: Date): Promise<any> {
    const result = await this.dataSource.query(
      `
				SELECT 'document_under_process' AS type, COUNT(*) AS count
				FROM tbl_file_processing_info
				WHERE is_completed = false
					AND created_at BETWEEN ? AND ?

				UNION ALL

        SELECT 'mail_document_under_process' AS type, COUNT(*) AS count
				FROM tbl_mail_file_processing_info
				WHERE is_completed = false
					AND created_at BETWEEN ? AND ?

        UNION ALL

				SELECT 'total_exceptions' AS type, COUNT(*) AS count
				FROM tbl_exception
				WHERE is_active = true AND is_deleted = false
					AND created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'pending_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE t.is_active = true
          AND t.is_deleted = false
          AND s.name IN ('${Status.TODO}', '${Status.IN_PROGRESS}','${Status.IN_REVIEW}')
					AND t.created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'unassigned_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE t.is_active = true
          AND t.is_deleted = false
          AND s.name = '${Status.UNASSIGNED}'
					AND t.created_at BETWEEN ? AND ?
			`,
      [
        startDate,
        endDate, // for doc_process
        startDate,
        endDate,// for mail_process
        startDate,
        endDate, // for total_exception
        startDate,
        endDate, // for pending_task
        startDate,
        endDate, // for unassigned_task
      ]
    );

    return result;
  }
/*
  async getGroupedReport(startDate: any, endDate: any, isCompleted?: boolean): Promise<any> {
    await this.dataSource.query(`SET @start_date = ?`, [startDate]);
    await this.dataSource.query(`SET @end_date = ?`, [endDate]);
    await this.dataSource.query(`SET @is_completed = ?`, [isCompleted]);
  
    await this.dataSource.query(`
      SELECT
        CASE
          WHEN TIMESTAMPDIFF(YEAR, @start_date, @end_date) >= 1 THEN 'YEAR'
          WHEN DATEDIFF(@end_date, @start_date) <= 7 THEN 'DAY'
          WHEN MONTH(@start_date) = MONTH(@end_date) AND YEAR(@start_date) = YEAR(@end_date) THEN 'WEEK'
          ELSE 'MONTH'
        END INTO @group_type;
    `);
  
    const result = await this.dataSource.query(`
      WITH RECURSIVE expected_labels AS (
        SELECT
          CASE
            WHEN @group_type = 'YEAR' THEN DATE_FORMAT(@start_date, '%Y')
            WHEN @group_type = 'MONTH' THEN DATE_FORMAT(@start_date, '%M')
            WHEN @group_type = 'WEEK' THEN 'Week 1'
            WHEN @group_type = 'DAY' THEN DATE_FORMAT(@start_date, '%Y-%m-%d')
          END AS label,
          CASE
            WHEN @group_type = 'WEEK' THEN DATE_FORMAT(@start_date, '%Y-%m-01')
            ELSE @start_date
          END AS dt
  
        UNION ALL
  
        SELECT
          CASE
            WHEN @group_type = 'YEAR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 YEAR), '%Y')
            WHEN @group_type = 'MONTH' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 MONTH), '%M')
            WHEN @group_type = 'WEEK' THEN CONCAT('Week ', FLOOR((DAY(DATE_ADD(dt, INTERVAL 7 DAY)) - 1) / 7) + 1)
            WHEN @group_type = 'DAY' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 DAY), '%Y-%m-%d')
          END,
          CASE
            WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
            WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
            WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
            WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
          END
        FROM expected_labels
        WHERE
          CASE
            WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
            WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
            WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
            WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
          END <= DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
          AND (
            @group_type != 'WEEK' OR
            (MONTH(DATE_ADD(dt, INTERVAL 7 DAY)) = MONTH(@start_date) AND YEAR(DATE_ADD(dt, INTERVAL 7 DAY)) = YEAR(@start_date))
          )
      )
      
      SELECT
        el.label,
        COUNT(t.created_at) AS value
      FROM expected_labels el
      LEFT JOIN (
        SELECT *
        FROM tbl_file_processing_info
        WHERE created_at BETWEEN DATE(@start_date) AND DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
          AND (@is_completed IS NULL OR is_completed = @is_completed)
      ) t
      ON (
        (@group_type = 'YEAR' AND DATE_FORMAT(t.created_at, '%Y') = el.label)
        OR (@group_type = 'MONTH' AND DATE_FORMAT(t.created_at, '%M') = el.label)
        OR (@group_type = 'DAY' AND DATE_FORMAT(t.created_at, '%Y-%m-%d') = el.label)
        OR (
          @group_type = 'WEEK'
          AND CONCAT('Week ', FLOOR((DAY(t.created_at) - 1) / 7) + 1) = el.label
          AND MONTH(t.created_at) = MONTH(@start_date)
          AND YEAR(t.created_at) = YEAR(@start_date)
        )
      )
      GROUP BY el.label
      ORDER BY MIN(el.dt);
    `);
  
    return result;
  }

  async getGroupedReportMail(startDate: any, endDate: any, isCompleted?: boolean): Promise<any> {
  await this.dataSource.query(`SET @start_date = ?`, [startDate]);
  await this.dataSource.query(`SET @end_date = ?`, [endDate]);
  await this.dataSource.query(`SET @is_completed = ?`, [isCompleted]);

  await this.dataSource.query(`
    SELECT
      CASE
        WHEN TIMESTAMPDIFF(YEAR, @start_date, @end_date) >= 1 THEN 'YEAR'
        WHEN DATEDIFF(@end_date, @start_date) <= 7 THEN 'DAY'
        WHEN MONTH(@start_date) = MONTH(@end_date) AND YEAR(@start_date) = YEAR(@end_date) THEN 'WEEK'
        ELSE 'MONTH'
      END INTO @group_type;
  `);

  const result = await this.dataSource.query(`
    WITH RECURSIVE expected_labels AS (
      SELECT
        CASE
          WHEN @group_type = 'YEAR' THEN DATE_FORMAT(@start_date, '%Y')
          WHEN @group_type = 'MONTH' THEN DATE_FORMAT(@start_date, '%M')
          WHEN @group_type = 'WEEK' THEN 'Week 1'
          WHEN @group_type = 'DAY' THEN DATE_FORMAT(@start_date, '%Y-%m-%d')
        END AS label,
        CASE
          WHEN @group_type = 'WEEK' THEN DATE_FORMAT(@start_date, '%Y-%m-01')
          ELSE @start_date
        END AS dt

      UNION ALL

      SELECT
        CASE
          WHEN @group_type = 'YEAR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 YEAR), '%Y')
          WHEN @group_type = 'MONTH' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 MONTH), '%M')
          WHEN @group_type = 'WEEK' THEN CONCAT('Week ', FLOOR((DAY(DATE_ADD(dt, INTERVAL 7 DAY)) - 1) / 7) + 1)
          WHEN @group_type = 'DAY' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 DAY), '%Y-%m-%d')
        END,
        CASE
          WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
          WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
          WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
          WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
        END
      FROM expected_labels
      WHERE
        CASE
          WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
          WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
          WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
          WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
        END <= DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
        AND (
          @group_type != 'WEEK' OR
          (MONTH(DATE_ADD(dt, INTERVAL 7 DAY)) = MONTH(@start_date) AND YEAR(DATE_ADD(dt, INTERVAL 7 DAY)) = YEAR(@start_date))
        )
    )

    SELECT
      el.label,
      COUNT(m.created_at) AS value
    FROM expected_labels el
    LEFT JOIN (
      SELECT *
      FROM tbl_mail_file_processing_info
      WHERE created_at BETWEEN DATE(@start_date) AND DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
        AND is_active = true AND is_deleted = false
        AND (@is_completed IS NULL OR is_completed = @is_completed)
    ) m
    ON (
      (@group_type = 'YEAR' AND DATE_FORMAT(m.created_at, '%Y') = el.label)
      OR (@group_type = 'MONTH' AND DATE_FORMAT(m.created_at, '%M') = el.label)
      OR (@group_type = 'DAY' AND DATE_FORMAT(m.created_at, '%Y-%m-%d') = el.label)
      OR (
        @group_type = 'WEEK'
        AND CONCAT('Week ', FLOOR((DAY(m.created_at) - 1) / 7) + 1) = el.label
        AND MONTH(m.created_at) = MONTH(@start_date)
        AND YEAR(m.created_at) = YEAR(@start_date)
      )
    )
    GROUP BY el.label
    ORDER BY MIN(el.dt);
  `);

  return result;
}
*/

  async getGroupedReport(startDate: any, endDate: any, isCompleted?: boolean): Promise<any> {
    await this.dataSource.query(`SET @start_date = ?`, [startDate]);
    await this.dataSource.query(`SET @end_date = ?`, [endDate]);
    await this.dataSource.query(`SET @is_completed = ?`, [isCompleted]);

    await this.dataSource.query(`
      SELECT
        CASE
          WHEN DATE(@start_date) = DATE(@end_date) THEN 'HOUR'
          WHEN TIMESTAMPDIFF(YEAR, @start_date, @end_date) >= 1 THEN 'YEAR'
          WHEN DATEDIFF(@end_date, @start_date) <= 7 THEN 'DAY'
          WHEN MONTH(@start_date) = MONTH(@end_date) AND YEAR(@start_date) = YEAR(@end_date) THEN 'WEEK'
          ELSE 'MONTH'
        END INTO @group_type;
    `);

    const result = await this.dataSource.query(`
      WITH RECURSIVE expected_labels AS (
        SELECT
          CASE
            WHEN @group_type = 'HOUR' THEN DATE_FORMAT(@start_date, '%H:00')
            WHEN @group_type = 'YEAR' THEN DATE_FORMAT(@start_date, '%Y')
            WHEN @group_type = 'MONTH' THEN DATE_FORMAT(@start_date, '%M')
            WHEN @group_type = 'WEEK' THEN 'Week 1'
            WHEN @group_type = 'DAY' THEN DATE_FORMAT(@start_date, '%Y-%m-%d')
          END AS label,
          CASE
            WHEN @group_type = 'WEEK' THEN DATE_FORMAT(@start_date, '%Y-%m-01')
            ELSE @start_date
          END AS dt

        UNION ALL

        SELECT
          CASE
            WHEN @group_type = 'HOUR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 HOUR), '%H:00')
            WHEN @group_type = 'YEAR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 YEAR), '%Y')
            WHEN @group_type = 'MONTH' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 MONTH), '%M')
            WHEN @group_type = 'WEEK' THEN CONCAT('Week ', FLOOR((DAY(DATE_ADD(dt, INTERVAL 7 DAY)) - 1) / 7) + 1)
            WHEN @group_type = 'DAY' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 DAY), '%Y-%m-%d')
          END,
          CASE
            WHEN @group_type = 'HOUR' THEN DATE_ADD(dt, INTERVAL 1 HOUR)
            WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
            WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
            WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
            WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
          END
        FROM expected_labels
        WHERE
          CASE
            WHEN @group_type = 'HOUR' THEN DATE_ADD(dt, INTERVAL 1 HOUR)
            WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
            WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
            WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
            WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
          END <= DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
          AND (
            @group_type != 'WEEK' OR
            (MONTH(DATE_ADD(dt, INTERVAL 7 DAY)) = MONTH(@start_date) AND YEAR(DATE_ADD(dt, INTERVAL 7 DAY)) = YEAR(@start_date))
          )
      )

      SELECT
        el.label,
        COUNT(t.created_at) AS value
      FROM expected_labels el
      LEFT JOIN (
        SELECT *
        FROM tbl_file_processing_info
        WHERE created_at BETWEEN @start_date AND @end_date
          AND (@is_completed IS NULL OR is_completed = @is_completed)
      ) t
      ON (
        (@group_type = 'HOUR' AND DATE_FORMAT(t.created_at, '%H:00') = el.label AND DATE(t.created_at) = DATE(@start_date))
        OR (@group_type = 'YEAR' AND DATE_FORMAT(t.created_at, '%Y') = el.label)
        OR (@group_type = 'MONTH' AND DATE_FORMAT(t.created_at, '%M') = el.label)
        OR (@group_type = 'DAY' AND DATE_FORMAT(t.created_at, '%Y-%m-%d') = el.label)
        OR (
          @group_type = 'WEEK'
          AND CONCAT('Week ', FLOOR((DAY(t.created_at) - 1) / 7) + 1) = el.label
          AND MONTH(t.created_at) = MONTH(@start_date)
          AND YEAR(t.created_at) = YEAR(@start_date)
        )
      )
      GROUP BY el.label
      ORDER BY MIN(el.dt);
    `);

    return result;
  }

  async getGroupedReportMail(startDate: any, endDate: any, isCompleted?: boolean): Promise<any> {
    await this.dataSource.query(`SET @start_date = ?`, [startDate]);
    await this.dataSource.query(`SET @end_date = ?`, [endDate]);
    await this.dataSource.query(`SET @is_completed = ?`, [isCompleted]);

    await this.dataSource.query(`
        SELECT
            CASE
                WHEN DATE(@start_date) = DATE(@end_date) THEN 'HOUR'
                WHEN TIMESTAMPDIFF(YEAR, @start_date, @end_date) >= 1 THEN 'YEAR'
                WHEN DATEDIFF(@end_date, @start_date) <= 7 THEN 'DAY'
                WHEN MONTH(@start_date) = MONTH(@end_date) AND YEAR(@start_date) = YEAR(@end_date) THEN 'WEEK'
                ELSE 'MONTH'
            END INTO @group_type;
    `);

    const result = await this.dataSource.query(`
        WITH RECURSIVE expected_labels AS (
            SELECT
                CASE
                    WHEN @group_type = 'YEAR' THEN DATE_FORMAT(@start_date, '%Y')
                    WHEN @group_type = 'MONTH' THEN DATE_FORMAT(@start_date, '%M')
                    WHEN @group_type = 'WEEK' THEN 'Week 1'
                    WHEN @group_type = 'DAY' THEN DATE_FORMAT(@start_date, '%Y-%m-%d')
                    WHEN @group_type = 'HOUR' THEN DATE_FORMAT(@start_date, '%H:00')
                END AS label,
                @start_date AS dt

            UNION ALL

            SELECT
                CASE
                    WHEN @group_type = 'YEAR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 YEAR), '%Y')
                    WHEN @group_type = 'MONTH' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 MONTH), '%M')
                    WHEN @group_type = 'WEEK' THEN CONCAT('Week ', FLOOR((DAY(DATE_ADD(dt, INTERVAL 7 DAY)) - 1) / 7) + 1)
                    WHEN @group_type = 'DAY' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 DAY), '%Y-%m-%d')
                    WHEN @group_type = 'HOUR' THEN DATE_FORMAT(DATE_ADD(dt, INTERVAL 1 HOUR), '%H:00')
                END,
                CASE
                    WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
                    WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
                    WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
                    WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
                    WHEN @group_type = 'HOUR' THEN DATE_ADD(dt, INTERVAL 1 HOUR)
                END
            FROM expected_labels
            WHERE
                CASE
                    WHEN @group_type = 'YEAR' THEN DATE_ADD(dt, INTERVAL 1 YEAR)
                    WHEN @group_type = 'MONTH' THEN DATE_ADD(dt, INTERVAL 1 MONTH)
                    WHEN @group_type = 'WEEK' THEN DATE_ADD(dt, INTERVAL 7 DAY)
                    WHEN @group_type = 'DAY' THEN DATE_ADD(dt, INTERVAL 1 DAY)
                    WHEN @group_type = 'HOUR' THEN DATE_ADD(dt, INTERVAL 1 HOUR)
                END <= DATE_ADD(DATE(@end_date), INTERVAL 1 DAY) - INTERVAL 1 SECOND
        )

        SELECT
            el.label,
            COUNT(m.created_at) AS value
        FROM expected_labels el
        LEFT JOIN (
            SELECT *
            FROM tbl_mail_file_processing_info
            WHERE created_at BETWEEN @start_date AND DATE_ADD(@end_date, INTERVAL 1 SECOND)
                AND is_active = true AND is_deleted = false
                AND (@is_completed IS NULL OR is_completed = @is_completed)
        ) m
        ON (
            (@group_type = 'YEAR' AND DATE_FORMAT(m.created_at, '%Y') = el.label)
            OR (@group_type = 'MONTH' AND DATE_FORMAT(m.created_at, '%M') = el.label)
            OR (@group_type = 'DAY' AND DATE_FORMAT(m.created_at, '%Y-%m-%d') = el.label)
            OR (@group_type = 'HOUR' AND DATE_FORMAT(m.created_at, '%H:00') = el.label)
            OR (
                @group_type = 'WEEK'
                AND CONCAT('Week ', FLOOR((DAY(m.created_at) - 1) / 7) + 1) = el.label
                AND MONTH(m.created_at) = MONTH(@start_date)
                AND YEAR(m.created_at) = YEAR(@start_date)
            )
        )
        GROUP BY el.label
        ORDER BY MIN(el.dt);
    `);

    return result;
  }

  async getUserTaskStats(userId: string, startDate?: string, endDate?: string): Promise<any> {
    await this.dataSource.query(`SET @user_id = ?`, [userId]);
    await this.dataSource.query(`SET @start_date = ?`, [startDate ?? null]);
    await this.dataSource.query(`SET @end_date = ?`, [endDate ?? null]);
  
    const query = `
      SELECT 'active_tasks' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name IN ('${Status.TODO}', '${Status.IN_PROGRESS}', '${Status.IN_REVIEW}')
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
  
      UNION ALL
  
      SELECT 'critical_overdue' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND task.priority = 1
        AND task.due_date < CURRENT_DATE
        AND (status.name IS NULL OR status.name NOT IN ('${Status.COMPLETED}'))
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
  
      UNION ALL
  
      SELECT 'pending_review' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name = '${Status.IN_REVIEW}'
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
    `;
  
    const result = await this.dataSource.query(query);
  
    return {
      active_tasks: parseInt(result.find(r => r.type === 'active_tasks')?.count || '0', 10),
      critical_overdue: parseInt(result.find(r => r.type === 'critical_overdue')?.count || '0', 10),
      pending_review: parseInt(result.find(r => r.type === 'pending_review')?.count || '0', 10),
    };
  }

  //Tasks completed with in due dates vs breached date based on division
  async completedVsBreachedTasksByDivision(startDate?: any, endDate?: any, priority?: any): Promise<any> {

    const params: any[] = [];
  
    let sql=
      `
      SELECT 
          d.division_name,
          
          SUM(
              CASE 
                  WHEN completed_history.completed_at IS NOT NULL 
                    AND DATE(completed_history.completed_at) <= DATE(t.due_date )
                  THEN 1 ELSE 0 
              END
          ) AS completed_within_due_date,
  
          SUM(
              CASE 
                  WHEN (
                      (completed_history.completed_at IS NULL AND DATE(t.due_date) < CURRENT_DATE)
                      OR (DATE(completed_history.completed_at) > DATE(t.due_date))
                      OR (DATE(completed_history.completed_at) IS NULL AND DATE(status_history.latest_status_time) > DATE(t.due_date))
                  ) 
                  THEN 1 ELSE 0 
              END
          ) AS breached_due_date
  
      FROM tbl_task t
      JOIN tbl_division d ON d.id = t.divisionId
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS latest_status_time
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name IN ('${Status.UNASSIGNED}', '${Status.TODO}', '${Status.IN_PROGRESS}', '${Status.IN_REVIEW}', '${Status.COMPLETED}')
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) status_history ON status_history.task_id = t.id
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS completed_at
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name = '${Status.COMPLETED}'
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) completed_history ON completed_history.task_id = t.id
  
      WHERE t.is_deleted = false
        AND t.is_active = true
        AND t.due_date IS NOT NULL`
        
      if (startDate && endDate) {
        sql += ` AND t.created_at BETWEEN ? AND ?`;
        params.push(startDate, endDate);
      }

    if (priority) {
        sql += ` AND t.priority = ?`;
        params.push(priority);
    }

    sql += ` GROUP BY d.id, d.division_name`;
    const result = await this.dataSource.query(sql, params);
      
    return result;
  }
  
  // Overall Task completed with due date and breached due date
  async completedVsBreachedTasks(startDate?: any, endDate?: any, priority?: any): Promise<any> {

    const params: any[] = [];

    let sql = `
      SELECT 
      COALESCE(
          SUM(
              CASE 
                  WHEN completed_history.completed_at IS NOT NULL 
                    AND DATE(completed_history.completed_at) <= DATE(t.due_date)
                  THEN 1 ELSE 0 
              END
          ),0
    ) AS completed_within_due_date,

     COALESCE(
          SUM(
              CASE 
                  WHEN (
                      (completed_history.completed_at IS NULL AND DATE(t.due_date) < CURRENT_DATE)
                      OR (DATE(completed_history.completed_at) > DATE(t.due_date))
                      OR (DATE(completed_history.completed_at) IS NULL AND DATE(status_history.latest_status_time) > DATE(t.due_date))
                  ) 
                  THEN 1 ELSE 0 
              END
          ),0
   ) AS breached_due_date
  
      FROM tbl_task t
   
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS latest_status_time
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name IN ('${Status.UNASSIGNED}', '${Status.TODO}', '${Status.IN_PROGRESS}', '${Status.IN_REVIEW}', '${Status.COMPLETED}')
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) status_history ON status_history.task_id = t.id
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS completed_at
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name = '${Status.COMPLETED}'
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) completed_history ON completed_history.task_id = t.id
  
      WHERE t.is_deleted = false
        AND t.is_active = true
        AND t.due_date IS NOT NULL`
   
        if (startDate && endDate) {
          sql+=` AND t.created_at BETWEEN ? AND ?`;
          params.push(startDate, endDate);
        }

        if (priority) {
          sql+= ` AND t.priority = ?`;
          params.push(priority);
        }
      const result = await this.dataSource.query(
        sql,
        params
      );
     
    return result;
  }

  async divisionWiseSummary(filter_input: any, limit: number, offset: number,start_date,end_date): Promise<any> {
    const finalStartDate = start_date || null;
    const finalEndDate =end_date||null
    const division = filter_input?.division || null;
  
  
    //  Count total unique divisions for pagination
    let countQuery = `
      SELECT COUNT(DISTINCT t1.division_name) AS total
      FROM tbl_task t
      LEFT JOIN tbl_division t1 ON t1.id = t.divisionId
      WHERE t.is_active = TRUE AND t.is_deleted = FALSE
    `;

    const countParams = [];
    if (division) {
      countQuery += ` AND t1.id = ? `;
      countParams.push(division);
    }
  
    const totalResult = await this.dataSource.query(countQuery, countParams);
    const total = totalResult[0]?.total || 0;
  
    let query = `
      SELECT
        t1.id AS division_id,
        t1.division_name,
        SUM(CASE WHEN (? IS NULL OR (t.created_at BETWEEN ? AND ?)) THEN 1 ELSE 0 END) AS total_tasks,
        SUM(CASE WHEN (? IS NULL OR (t.created_at BETWEEN ? AND ?)) AND t2.name = '${Status.COMPLETED}' THEN 1 ELSE 0 END) AS completed_tasks,
        SUM(CASE WHEN (? IS NULL OR (t.created_at BETWEEN ? AND ?)) AND t2.name IN ('${Status.IN_PROGRESS}','${Status.IN_REVIEW}') THEN 1 ELSE 0 END) AS in_progress_tasks,
        SUM(CASE 
        WHEN (? IS NULL OR (t.created_at BETWEEN ? AND ?)) 
          AND t2.name != '${Status.COMPLETED}'
          AND DATE(t.due_date) < CURRENT_DATE() 
        THEN 1 ELSE 0 
      END) AS overdue_tasks
      FROM tbl_task t
      LEFT JOIN tbl_division t1 ON t1.id = t.divisionId
      LEFT JOIN tbl_status t2 ON t2.id = t.statusId
      LEFT JOIN tbl_department t3 ON t3.id = t.departmentId
      WHERE t.is_active = TRUE AND t.is_deleted = FALSE
    `;
  
    const params = [
      finalStartDate, finalStartDate, finalEndDate,
      finalStartDate, finalStartDate, finalEndDate,
      finalStartDate, finalStartDate, finalEndDate,
      finalStartDate, finalStartDate, finalEndDate
    ];
    if (division) {
      query += ` AND t1.id = ? `;
      params.push(division);
    }
  
    query += ` GROUP BY t1.division_name,t1.id LIMIT ? OFFSET ? `;
    params.push(limit, offset);
  
    const result = await this.dataSource.query(query, params);
  
    return { 
      results: result,
      pagination:{
        page: offset+1,
        per_page: limit,
        found: result.length,
        total:Number(total),
      }
    };
  }

  async getTaskStatusBreakdown( userId: string, start_date?: string, end_date?: string ): Promise<any>{
    
    await this.dataSource.query(`SET @user_id = ?`, [userId]);
    await this.dataSource.query(`SET @start_date = ?`, [start_date ?? null]);
    await this.dataSource.query(`SET @end_date = ?`, [end_date ?? null]);
  
    const query = `
      SELECT 'open_tasks' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name IN ('${Status.TODO}', '${Status.IN_PROGRESS}', '${Status.IN_REVIEW}')
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND DATE(task.due_date) > CURRENT_DATE
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
  
      UNION ALL
  
      SELECT 'due_today' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND DATE(task.due_date) = CURRENT_DATE
        AND (status.name IS NULL OR status.name != '${Status.COMPLETED}')
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
  
      UNION ALL
  
      SELECT 'completed_tasks' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name = '${Status.COMPLETED}'
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
  
      UNION ALL
  
      SELECT 'overdue_tasks' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND task.due_date < CURRENT_DATE
        AND (status.name IS NULL OR status.name != '${Status.COMPLETED}')
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
          
      UNION ALL

      SELECT 'reassigned_tasks' AS type, COUNT(*) AS count
        FROM (
          SELECT DISTINCT th.taskId
          FROM tbl_task_history th
          WHERE th.assignedFromId = CONVERT(@user_id USING utf8mb4)
            AND th.operation = '${Operation.REASSIGN}'
            AND th.is_active = true
            AND th.is_deleted = false
        ) AS reassigned_tasks
        JOIN tbl_task t ON t.id = reassigned_tasks.taskId
        WHERE t.is_active = true
          AND t.is_deleted = false
          AND (
            @start_date IS NULL OR @end_date IS NULL OR
            DATE(t.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
          );
    `;

    /*
      SELECT 'reassigned_tasks' AS type, COUNT(*) AS count
      FROM tbl_task_history
      WHERE assignedFromId = CONVERT(@user_id USING utf8mb4)
        AND operation ='${Operation.REASSIGN}'
        AND is_active = true
        AND is_deleted = false
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        );
    */
  
    const result = await this.dataSource.query(query);
  
    return {
      open_tasks: parseInt(result.find(r => r.type === 'open_tasks')?.count || '0', 10),
      due_today: parseInt(result.find(r => r.type === 'due_today')?.count || '0', 10),
      completed_tasks: parseInt(result.find(r => r.type === 'completed_tasks')?.count || '0', 10),
      overdue_tasks: parseInt(result.find(r => r.type === 'overdue_tasks')?.count || '0', 10),
      reassigned_tasks: parseInt(result.find(r => r.type === 'reassigned_tasks')?.count || '0', 10),
    };
  }

  async getTaskAnalysisReport(
    userId: string,
    start_date?: string,
    end_date?: string,
    priority?: string
  ): Promise<any> {
    const cleanStartDate = start_date?.trim() === '' ? null : start_date?.trim() ?? null;
    const cleanEndDate = end_date?.trim() === '' ? null : end_date?.trim() ?? null;
    const cleanPriority = priority?.trim() === '' ? null : priority?.trim() ?? null;    

    await this.dataSource.query(`SET @user_id = ?`, [userId]);
    await this.dataSource.query(`SET @start_date = ?`, [cleanStartDate]);
    await this.dataSource.query(`SET @end_date = ?`, [cleanEndDate]);
    await this.dataSource.query(`SET @priority = ?`, [cleanPriority]);
  
    const query = `
      SELECT 'tasks_not_started' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name = '${Status.TODO}'
        AND task.due_date > CURRENT_DATE
        AND DATEDIFF(CURRENT_DATE, task.created_at) > 1
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (@priority IS NULL OR task.priority = CAST(@priority AS SIGNED))
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )

      UNION ALL

      SELECT 'tasks_pending' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND status.name IN ('${Status.IN_PROGRESS}', '${Status.IN_REVIEW}')
        AND DATEDIFF(CURRENT_DATE, task.created_at) > 7
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (@priority IS NULL OR task.priority = CAST(@priority AS SIGNED))
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )

      UNION ALL

      SELECT 'high_priority_open_count' AS type, COUNT(*) AS count
      FROM tbl_task task
      LEFT JOIN tbl_status status ON task.statusId = status.id
      WHERE task.is_deleted = false
        AND task.is_active = true
        AND task.priority = 1
        AND (status.name IS NULL OR status.name != '${Status.COMPLETED}')
        AND task.due_date < CURRENT_DATE
        AND task.assignedToId = CONVERT(@user_id USING utf8mb4)
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        )

      UNION ALL

      SELECT 'reassigned_tasks' AS type, COUNT(*) AS count
      FROM tbl_task task
      WHERE task.task_reassign_count > 2
      AND is_active = true
      AND is_deleted = false
      AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(task.created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        );
     
    `;

    /**
     * Reassigned tasks - count for getTaskAnalysisReport old logic
     * 
     * SELECT 'reassigned_tasks' AS type, COUNT(*) AS count
     FROM tbl_task_history
     WHERE assignedFromId = CONVERT(@user_id USING utf8mb4)
        AND operation ='${Operation.REASSIGN}'
        AND is_active = true
        AND is_deleted = false
        AND (
          @start_date IS NULL OR @end_date IS NULL OR
          DATE(created_at) BETWEEN DATE(@start_date) AND DATE(@end_date)
        );
     */

  
    const result = await this.dataSource.query(query);
  
    return {
      tasks_not_started: parseInt(result.find(r => r.type === 'tasks_not_started')?.count || '0', 10),
      tasks_pending: parseInt(result.find(r => r.type === 'tasks_pending')?.count || '0', 10),
      tasks_reassigned: parseInt(result.find(r => r.type === 'reassigned_tasks')?.count || '0', 10),
      high_priority_open_count: parseInt(result.find(r => r.type === 'high_priority_open_count')?.count || '0', 10),
    };

  }

  async stepWiseTaskStatus(startDate: any, endDate: any, division: any, limit: number, offset: number): Promise<any> {
    // Count total steps (for pagination)
    let countQuery = `
        SELECT COUNT(DISTINCT s.id) AS total
        FROM tbl_steps s
        WHERE s.is_active = TRUE AND s.is_deleted = FALSE
        ${division ? `AND s.divisionId = ?` : ''}
        ${startDate && endDate ? `AND s.created_at BETWEEN ? AND ?` : ''}
    `;
    
    const countParams: any[] = [];
    if (division) countParams.push(division);
    if (startDate && endDate) countParams.push(startDate, endDate);

    const totalResult = await this.dataSource.query(countQuery, countParams);
    const total = totalResult[0]?.total || 0;

    // Main query for step-wise breakdown
    let query = `
        SELECT 
            s.id AS step_id,
            s.step_name,
            COUNT(t.id) AS total_tasks,
            SUM(CASE WHEN st.name = '${Status.COMPLETED}' THEN 1 ELSE 0 END) AS completed,
            SUM(CASE WHEN st.name IN('${Status.IN_PROGRESS}','${Status.IN_REVIEW}') THEN 1 ELSE 0 END) AS in_progress,
            SUM(
                CASE 
                    WHEN t.due_date IS NOT NULL AND t.due_date < CURRENT_DATE
                    AND st.name  !='${Status.COMPLETED}'
                THEN 1 ELSE 0 END
            ) AS overdue             
        FROM tbl_steps s
        LEFT JOIN tbl_task t ON t.stepId = s.id 
            AND t.is_active = TRUE AND t.is_deleted = FALSE
            ${division ? `AND t.divisionId = ?` : ''}
        LEFT JOIN tbl_status st ON t.statusId = st.id
        WHERE s.is_active = TRUE AND s.is_deleted = FALSE
            ${division ? `AND s.divisionId = ?` : ''}
            ${startDate && endDate ? `AND t.created_at BETWEEN ? AND ?` : ''}
        GROUP BY s.id, s.step_name
        ORDER BY s.step_name DESC
        LIMIT ? OFFSET ?
    `;

      const params: any[] = [];
      if (division) params.push(division); 
      if (division) params.push(division); 
      if (startDate && endDate) params.push(startDate, endDate);
      params.push(limit, offset);

      const result = await this.dataSource.query(query, params);

      return {
          results: result,
          pagination: {
              page: offset / limit + 1,
              per_page: limit,
              found: result.length,
              total: Number(total),
          },
      };
  }


  async stepWiseTaskStatusWithoutPagination(startDate: Date, endDate: Date, division: string){
  // Main query for step-wise breakdown
  let query = `
      SELECT 
          s.id AS step_id,
          s.step_name,
          COUNT(t.id) AS total_tasks,
          SUM(CASE WHEN st.name = '${Status.COMPLETED}' THEN 1 ELSE 0 END) AS completed,
          SUM(CASE WHEN st.name IN ('${Status.IN_PROGRESS}','${Status.IN_REVIEW}') THEN 1 ELSE 0 END) AS in_progress,
          SUM(
              CASE 
                  WHEN t.due_date IS NOT NULL AND t.due_date < CURRENT_DATE
                  AND st.name  !='${Status.COMPLETED}'
              THEN 1 ELSE 0 END
          ) AS overdue
      FROM tbl_steps s
      LEFT JOIN tbl_task t ON t.stepId = s.id 
          AND t.is_active = TRUE AND t.is_deleted = FALSE
          ${division ? `AND t.divisionId = ?` : ''}
      LEFT JOIN tbl_status st ON t.statusId = st.id
      WHERE s.is_active = TRUE AND s.is_deleted = FALSE
          ${division ? `AND s.divisionId = ?` : ''}
          ${startDate && endDate ? `AND t.created_at BETWEEN ? AND ?` : ''}
      GROUP BY s.id, s.step_name
      ORDER BY s.step_name DESC
  `;

   const params: any[] = [];
   if (division) params.push(division); 
   if (division) params.push(division); 
   if (startDate && endDate) params.push(startDate, endDate);

   const result = await this.dataSource.query(query, params);

   return result
    
  }
  
    
   
}
