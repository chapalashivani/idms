import { Controller, Post } from "@nestjs/common";
import { CronService } from "./cron.service";


@Controller('cron')
export class CronController {
  constructor(private readonly cronService: CronService) {}

  @Post('test-overdue')
  async testOverdueCron() {
    await this.cronService.checkOverdueTasks();
    return { message: 'Overdue task notification cron triggered manually.' };
  }

  @Post('test-duesoon')
  async testDueSoon() {
    await this.cronService.checkDueSoonTasks();
    return { message: 'DueSoon task notification cron triggered manually.' };
  }

}