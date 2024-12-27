import {
  Exclude,
  Expose,
  plainToInstance,
  Transform,
  Type,
} from "class-transformer";

@Exclude()
export class sendOtpResponse {
  @Expose()
  id: number;

  @Expose()
  email: string;
}
