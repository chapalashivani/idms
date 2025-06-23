import { Controller, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { DashboardService } from "./dashboard.service";

@Controller("dashboard")
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}
}
