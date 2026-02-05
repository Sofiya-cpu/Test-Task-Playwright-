import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { DeploymentStatus } from '@prisma/client';

interface DeploymentJobData {
  deploymentId: string;
  releaseId: string;
}

@Processor('deployments')
export class DeploymentProcessor extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {
    super();
  }

  async process(job: Job<DeploymentJobData>): Promise<void> {
    const { deploymentId, releaseId } = job.data;

    console.log(`Processing deployment ${deploymentId} for release ${releaseId}`);

    // Update status to IN_PROGRESS
    await this.prisma.deployment.update({
      where: { id: deploymentId },
      data: { status: DeploymentStatus.IN_PROGRESS },
    });

    // Simulate deployment work (5 seconds)
    await this.delay(5000);

    // Randomly succeed or fail (90% success rate)
    const success = Math.random() > 0.1;

    if (success) {
      await this.prisma.deployment.update({
        where: { id: deploymentId },
        data: {
          status: DeploymentStatus.SUCCESS,
          completedAt: new Date(),
          logs: 'Deployment completed successfully.\n\nSteps:\n1. Built application\n2. Ran tests\n3. Deployed to production\n4. Health check passed',
        },
      });

      await this.prisma.release.update({
        where: { id: releaseId },
        data: {
          status: DeploymentStatus.SUCCESS,
          deployedAt: new Date(),
        },
      });

      // Get release info for notification
      const release = await this.prisma.release.findUnique({
        where: { id: releaseId },
      });

      if (release) {
        await this.notificationsService.create(
          release.userId,
          'Deployment Successful',
          `Release ${release.name} has been deployed successfully.`,
        );
      }
    } else {
      await this.prisma.deployment.update({
        where: { id: deploymentId },
        data: {
          status: DeploymentStatus.FAILED,
          completedAt: new Date(),
          logs: 'Deployment failed.\n\nError: Health check failed after deployment.\nRollback initiated.',
        },
      });

      await this.prisma.release.update({
        where: { id: releaseId },
        data: { status: DeploymentStatus.FAILED },
      });

      const release = await this.prisma.release.findUnique({
        where: { id: releaseId },
      });

      if (release) {
        await this.notificationsService.create(
          release.userId,
          'Deployment Failed',
          `Release ${release.name} deployment failed. Please check the logs.`,
        );
      }
    }

    console.log(`Deployment ${deploymentId} completed with status: ${success ? 'SUCCESS' : 'FAILED'}`);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
