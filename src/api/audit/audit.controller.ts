import { Controller, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from "src/guard/jwt-auth.guard";

// @UseGuards(JwtAuthGuard)
@Controller('audit')
export class AuditController {
	
}
