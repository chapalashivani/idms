import { Body, Controller, Post, Req, Res, UseGuards } from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { ExceptionService } from "./exception.service";

@Controller("exception")
@UseGuards(AuthGuard)
export class ExceptionController {
  constructor(private readonly exceptionService: ExceptionService) {}
}
