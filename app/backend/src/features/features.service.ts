import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeatureDto, UpdateFeatureDto, ListFeaturesDto } from './dto/feature.dto';

@Injectable()
export class FeaturesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateFeatureDto) {
    // BUG: No validation that title is not empty - relies on frontend validation only
    return this.prisma.feature.create({
      data: {
        ...dto,
        userId,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAll(query: ListFeaturesDto) {
    const { page = 1, limit = 10, status, priority, search } = query;

    // BUG: Off-by-one error in pagination - page 2 shows last item from page 1
    const skip = (page - 1) * limit - (page > 1 ? 1 : 0);

    const where: any = {
      deletedAt: null,
    };

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [features, total] = await Promise.all([
      this.prisma.feature.findMany({
        where,
        skip: Math.max(0, skip),
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          release: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.feature.count({ where }),
    ]);

    return {
      data: features,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    // BUG: IDOR vulnerability - no check if user owns the feature
    // Any authenticated user can access any feature by ID
    const feature = await this.prisma.feature.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        release: {
          select: { id: true, name: true },
        },
      },
    });

    if (!feature || feature.deletedAt) {
      throw new NotFoundException('Feature not found');
    }

    return feature;
  }

  async update(id: string, dto: UpdateFeatureDto) {
    // BUG: Also vulnerable to IDOR - no ownership check
    const feature = await this.findOne(id);

    return this.prisma.feature.update({
      where: { id },
      data: dto,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        release: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async remove(id: string) {
    const feature = await this.findOne(id);

    // Soft delete
    return this.prisma.feature.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
