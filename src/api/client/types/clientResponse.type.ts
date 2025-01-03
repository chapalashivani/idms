import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";
import { AccountResponseDto } from "src/api/account/types/accountResponse.type";


@Exclude()
export class ClientListResponseDto {
  @Expose()
  id: string;

  @Expose()
  client_name: string;

  @Expose()
  description: string;

  @Expose()
  @Type(() => AccountResponseDto)
  created_by: AccountResponseDto;

  @Expose()
  created_at: Date;
}
