import { Test, TestingModule } from '@nestjs/testing';
import { SambaService } from './samba.service';

describe('SambaService', () => {
  let service: SambaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SambaService],
    }).compile();

    service = module.get<SambaService>(SambaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
