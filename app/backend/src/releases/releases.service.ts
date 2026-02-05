import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReleaseDto, UpdateReleaseDto } from './dto/release.dto';
import { DeploymentStatus } from '@prisma/client';

@Injectable()
export class ReleasesService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('deployments') private deploymentsQueue: Queue,
  ) {}

  async create(userId: string, dto: CreateReleaseDto) {
    return this.prisma.release.create({
      data: {
        ...dto,
        userId,
      },
      include: {
        features: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.release.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        features: {
          where: { deletedAt: null },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
        deployments: {
          orderBy: { startedAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async findOne(id: string) {
    const release = await this.prisma.release.findUnique({
      where: { id },
      include: {
        features: {
          where: { deletedAt: null },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
        deployments: {
          orderBy: { startedAt: 'desc' },
        },
      },
    });

    if (!release) {
      throw new NotFoundException('Release not found');
    }

    return release;
  }

  async update(id: string, dto: UpdateReleaseDto) {
    await this.findOne(id);

    return this.prisma.release.update({
      where: { id },
      data: dto,
      include: {
        features: {
          where: { deletedAt: null },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async deploy(id: string) {
    const release = await this.findOne(id);

    // BUG: Race condition - no check if deployment is already in progress
    // Rapidly clicking "Deploy" will create multiple deployment jobs
    // Should check: if (release.status === 'IN_PROGRESS') throw new BadRequestException(...)

    // Create deployment record
    const deployment = await this.prisma.deployment.create({
      data: {
        releaseId: id,
        status: DeploymentStatus.PENDING,
      },
    });

    // Update release status
    await this.prisma.release.update({
      where: { id },
      data: { status: DeploymentStatus.IN_PROGRESS },
    });

    // Queue the deployment job
    await this.deploymentsQueue.add('deploy', {
      deploymentId: deployment.id,
      releaseId: id,
    });

    return {
      message: 'Deployment started',
      deploymentId: deployment.id,
    };
  }

  async getDeploymentStatus(releaseId: string, deploymentId: string) {
    const deployment = await this.prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        releaseId,
      },
    });

    if (!deployment) {
      throw new NotFoundException('Deployment not found');
    }

    return deployment;
  }
}
