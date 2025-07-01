import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsString } from "class-validator";

export class DashboardDTO {
  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  start_date: Date;

  @Type(() => Date)
  @IsNotEmpty()
  @IsDate()
  end_date: Date;
}
