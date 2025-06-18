import { isNotEmpty, IsNotEmpty, IsString } from "class-validator";

export class CreateNotificationDto {

  @IsString()
  @IsNotEmpty()
  notification_type: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsNotEmpty()
  data: object;

}