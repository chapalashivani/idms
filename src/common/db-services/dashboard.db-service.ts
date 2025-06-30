import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskTable } from "../entities/task.entity";
import { Repository, DataSource } from "typeorm";
import { FileProcessingInfo } from "../entities/file-processing-info.entity";
import { Status } from "src/utility/constants.utils";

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

				SELECT 'total_exceptions' AS type, COUNT(*) AS count
				FROM tbl_exception
				WHERE is_active = true
					AND created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'pending_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE s.name IN (${Status.TODO}, ${Status.IN_PROGRESS})
					AND t.created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'unassigned_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE s.name = ${Status.UNASSIGNED}
					AND t.created_at BETWEEN ? AND ?
			`,
      [
        startDate,
        endDate, // for doc_process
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
    `;
  
    const result = await this.dataSource.query(query);
  
    return {
      active_tasks: parseInt(result.find(r => r.type === 'active_tasks')?.count || '0', 10),
      critical_overdue: parseInt(result.find(r => r.type === 'critical_overdue')?.count || '0', 10),
      pending_review: parseInt(result.find(r => r.type === 'pending_review')?.count || '0', 10),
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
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
          task.created_at BETWEEN DATE(@start_date) AND DATE(@end_date)
        )
    `;

  
    const result = await this.dataSource.query(query);
  
    return {
      tasks_not_started: parseInt(result.find(r => r.type === 'tasks_not_started')?.count || '0', 10),
      tasks_pending: parseInt(result.find(r => r.type === 'tasks_pending')?.count || '0', 10),
      tasks_reassigned: 0,
      high_priority_open_count: parseInt(result.find(r => r.type === 'high_priority_open_count')?.count || '0', 10),
    };

  }
  
  
}
