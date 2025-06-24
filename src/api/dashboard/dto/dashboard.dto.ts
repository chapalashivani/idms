import { IsNotEmpty, IsString } from "class-validator";

export class DashboardDTO {
  @IsNotEmpty()
  @IsString()
  start_date: string;

  @IsNotEmpty()
  @IsString()
  end_date: string;
}
