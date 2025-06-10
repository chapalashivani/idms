import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PdfEditorDetails } from "src/common/entities/pdf-editer-details.entity";

import { start } from "repl";
import { Folder } from "src/common/entities/folder.entity";
import { PdfTimerDbService } from "src/common/db-services/pdf-timer.db-service";
import { PdfTimer } from "src/common/entities/pdf-timer.entity";
import { SocketGateway } from "../socket/socket.gateway";
import { SocketService } from "../socket/socket.service";
import { SOCKET_MESSAGE } from "src/utility/constants.utils";

@Injectable()
export class PdfTimerService {
  constructor(
    private readonly pdfTimerDbService: PdfTimerDbService,
    private readonly i18n: I18nIdmsService,
    private socketGateway: SocketGateway,
    private readonly socketService: SocketService,
  ) {}

  async createPdfEditorDetails(req, res, body) {
    try {
      const pdfTimer = await this.pdfTimerDbService.findOne({
        where: { id: body?.id },
      });
      if (pdfTimer) {
        throw new CustomError({ code: 11015, source: "Pdf timer" });
      }
      let pdfEditorDetailsBind = await new PdfTimer().bind({
        id: body?.id,
        start_time: body?.start_time,
        url: body?.url,
        folder: new Folder().bind({
          id: body.folder,
        }),
        folder_name: body?.folder_name,
        created_by: req?.user?.id,
      });
      const createPdfEditorDetails =
        await this.pdfTimerDbService.save(pdfEditorDetailsBind);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Pdf timer" },
          "en",
          {
            id: createPdfEditorDetails?.id,
          }
        )
      );
    } catch (error) {
      res.status(400).send({ message: error.message });
    }
  }

  async updatePdfEditorDetails(req, res, id, body): Promise<any> {
    try {
      const pdfEditorDetails = await this.pdfTimerDbService.findOne({
        where: { id: id },
        relations:['created_by']
      });
      console.log(pdfEditorDetails,"pdfEditorDetails")
      console.log(body?.loading_close_time,"body?.loading_close_time")
      console.log(body?.protocal_hit_time,"body?.protocal_hit_time")
      if (!pdfEditorDetails) {
        throw new CustomError({ code: 11002, source: "Pdf timer" });
      }
      let overall_duration = "";
      let protocal_hit_duration = "";
      if (body?.loading_close_time) {
        const date1 = new Date(pdfEditorDetails?.start_time);
        const date2 = new Date(body?.loading_close_time);

        const diffInMs = date2.getTime() - date1.getTime();
        const minutes = Math.floor(diffInMs / 60000);
        const seconds = Math.floor((diffInMs % 60000) / 1000);
        const milliseconds = Math.floor(diffInMs % 1000);
        overall_duration = `${minutes}:${seconds}:${milliseconds}`;
      }
      if (body?.protocal_hit_time) {
        const date1 = new Date(pdfEditorDetails?.start_time);
        const date2 = new Date(body?.protocal_hit_time);

        const diffInMs = date2.getTime() - date1.getTime();
        const minutes = Math.floor(diffInMs / 60000);
        const seconds = Math.floor((diffInMs % 60000) / 1000);
        const milliseconds = Math.floor(diffInMs % 1000);
        protocal_hit_duration = `${minutes}:${seconds}:${milliseconds}`;
      }
      let pdfEditorDetailsBind = await new PdfTimer().bind({
        id: id,
        overall_duration: body?.loading_close_time
          ? overall_duration
          : pdfEditorDetails?.overall_duration
            ? pdfEditorDetails?.overall_duration
            : null,
        protocal_hit_duration: body?.protocal_hit_time
          ? protocal_hit_duration
          : pdfEditorDetails?.protocal_hit_duration
            ? pdfEditorDetails?.protocal_hit_duration
            : null,
        ...body,
        updated_by: req?.user?.id,
      });
      const updatePdfEditorDetails =
        await this.pdfTimerDbService.update(pdfEditorDetailsBind);

      // if(body?.protocal_hit_time) {
      //   let socketsesssion = await this.socketService.getSessions({
      //     user:{
      //       id:pdfEditorDetails?.created_by?.id
      //     }
      //   });
      //   console.log('close-file')
      //   await this.socketGateway.handleMessage({user_id: pdfEditorDetails?.created_by?.id},socketsesssion.map(i=>i.id),SOCKET_MESSAGE?.CLOSE_PDF_VIEWER_LOADER);
      // }
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "update", source: "Pdf timer" },
          "en",
          {
            id: updatePdfEditorDetails?.id,
          }
        )
      );
    } catch (error) {
      res.status(400).send({ message: error.message });
    }
  }
}
