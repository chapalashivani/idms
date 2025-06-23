import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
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

  async documentStatus(startDate: string, endDate: string): Promise<any> {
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
				WHERE s.name NOT IN ('Unassigned', 'Todo', 'Completed')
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
}
