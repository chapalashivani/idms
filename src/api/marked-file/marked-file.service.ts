import { Injectable } from '@nestjs/common';
import { I18nIdmsService } from '../i18n/i18nIdms.service';
import { MarkedFileDbService } from 'src/common/db-services/marked-files.db-service';
import { MarkedFileCreateDTO } from './dto/marked-file.dto';
import { MarkedFiles } from 'src/common/entities/marked-files.entity';

@Injectable()
export class MarkedFileService {
  constructor(
    private readonly markedFileDbService: MarkedFileDbService,
    private readonly i18n: I18nIdmsService
  ) {}
  

    async create(
        req,
        res,
    ): Promise<any> {
        try {
            const { body } = req;
            let markedFilesBind = new MarkedFiles().bind({
                ...body,
                created_by: req?.user?.id,
            });
            const createMarkedFiles = await this.markedFileDbService.save(markedFilesBind);

            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: "create", source: "Folder Note" },
                    "en",
                    {
                        id: createMarkedFiles?.id,
                    }
                )
            );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
}
