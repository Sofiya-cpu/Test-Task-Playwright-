import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DeploymentProcessor } from './deployment.processor';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'deployments',
    }),
    NotificationsModule,
  ],
  providers: [DeploymentProcessor],
})
export class JobsModule {}
