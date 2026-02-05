import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ReleasesController } from './releases.controller';
import { ReleasesService } from './releases.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'deployments',
    }),
  ],
  controllers: [ReleasesController],
  providers: [ReleasesService],
  exports: [ReleasesService],
})
export class ReleasesModule {}
