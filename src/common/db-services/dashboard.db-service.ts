import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskTable } from "../entities/task.entity";
import { Repository, DataSource } from "typeorm";
import { FileProcessingInfo } from "../entities/file-processing-info.entity";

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
				FROM tbl_file_processing_info
				WHERE is_exception = true
					AND created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'pending_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE s.name IN ('Todo', 'Inprogress')
					AND t.created_at BETWEEN ? AND ?

				UNION ALL

				SELECT 'unassigned_tasks' AS type, COUNT(*) AS count
				FROM tbl_task t
				JOIN tbl_status s ON t.statusID = s.id
				WHERE s.name = 'Unassigned'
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
        AND status.name IN ('Todo', 'Inprogress', 'Inreview')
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
        AND (status.name IS NULL OR status.name NOT IN ('Completed', 'Cancelled'))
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
        AND status.name = 'Inreview'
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

  //Tasks completed with in due dates vs breached date based on division
  async completedVsBreachedTasksByDivision(startDate?: any, endDate?: any, priority?: any): Promise<any> {

    const filters: string[] = [];
    const params: any[] = [];

    // Date range filter
    if (startDate && endDate) {
      filters.push(`t.created_at BETWEEN ? AND ?`);
      params.push(startDate, endDate);
     
    }
  
    if (priority) {
      filters.push(`t.priority = ?`);
      params.push(priority);
    }
  
    const whereClause = filters.length ? ' AND ' + filters.join(' AND ') : '';
    const result = await this.dataSource.query(
      `
      SELECT 
          d.division_name,
          
          SUM(
              CASE 
                  WHEN completed_history.completed_at IS NOT NULL 
                    AND completed_history.completed_at <= t.due_date 
                  THEN 1 ELSE 0 
              END
          ) AS completed_within_due_date,
  
          SUM(
              CASE 
                  WHEN (
                      (completed_history.completed_at IS NULL AND t.due_date < CURRENT_TIMESTAMP)
                      OR (completed_history.completed_at > t.due_date)
                      OR (completed_history.completed_at IS NULL AND status_history.latest_status_time > t.due_date)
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
          WHERE s.name IN ('unassigned', 'todo', 'in_progress', 'in_review', 'completed')
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) status_history ON status_history.task_id = t.id
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS completed_at
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name = 'completed'
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) completed_history ON completed_history.task_id = t.id
  
      WHERE t.is_deleted = false
        AND t.is_active = true
        AND t.due_date IS NOT NULL
        ${whereClause}
  
      GROUP BY d.id, d.division_name;
      `,
      params
    );
   
     
    return result;
  }
  
  // Overall Task completed with due date and breached due date
  async completedVsBreachedTasks(startDate?: any, endDate?: any, priority?: any): Promise<any> {

    const filters: string[] = [];
    const params: any[] = [];

    // Date range filter
    if (startDate && endDate) {
      filters.push(`t.created_at BETWEEN ? AND ?`);
      params.push(startDate, endDate);
     
    }
  
    if (priority) {
      filters.push(`t.priority = ?`);
      params.push(priority);
    }
  
    const whereClause = filters.length ? ' AND ' + filters.join(' AND ') : '';
   
    const result = await this.dataSource.query(
      `
      SELECT 
          SUM(
              CASE 
                  WHEN completed_history.completed_at IS NOT NULL 
                    AND completed_history.completed_at <= t.due_date 
                  THEN 1 ELSE 0 
              END
          ) AS completed_within_due_date,
  
          SUM(
              CASE 
                  WHEN (
                      (completed_history.completed_at IS NULL AND t.due_date < CURRENT_TIMESTAMP)
                      OR (completed_history.completed_at > t.due_date)
                      OR (completed_history.completed_at IS NULL AND status_history.latest_status_time > t.due_date)
                  ) 
                  THEN 1 ELSE 0 
              END
          ) AS breached_due_date
  
      FROM tbl_task t
   
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS latest_status_time
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name IN ('unassigned', 'todo', 'in_progress', 'in_review', 'completed')
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) status_history ON status_history.task_id = t.id
  
      LEFT JOIN (
          SELECT th.taskId AS task_id, MAX(th.created_at) AS completed_at
          FROM tbl_task_history th
          JOIN tbl_status s ON s.id = th.statusId
          WHERE s.name = 'completed'
            AND th.is_deleted = false
            AND th.is_active = true
          GROUP BY th.taskId
      ) completed_history ON completed_history.task_id = t.id
  
      WHERE t.is_deleted = false
        AND t.is_active = true
        AND t.due_date IS NOT NULL
        ${whereClause}
  
      `,
      params
    );
     
    return result;
  }

}
