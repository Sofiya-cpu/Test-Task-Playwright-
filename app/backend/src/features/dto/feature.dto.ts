import { IsString, IsOptional, IsEnum, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { FeatureStatus, FeaturePriority } from '@prisma/client';

export class CreateFeatureDto {
  @ApiProperty({ example: 'User Authentication' })
  @IsString()
  // BUG: Missing @IsNotEmpty() - allows empty string
  title: string;

  @ApiPropertyOptional({ example: 'Implement JWT-based authentication' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: FeatureStatus, default: 'DRAFT' })
  @IsEnum(FeatureStatus)
  @IsOptional()
  status?: FeatureStatus;

  @ApiPropertyOptional({ enum: FeaturePriority, default: 'MEDIUM' })
  @IsEnum(FeaturePriority)
  @IsOptional()
  priority?: FeaturePriority;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  releaseId?: string;
}

export class UpdateFeatureDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: FeatureStatus })
  @IsEnum(FeatureStatus)
  @IsOptional()
  status?: FeatureStatus;

  @ApiPropertyOptional({ enum: FeaturePriority })
  @IsEnum(FeaturePriority)
  @IsOptional()
  priority?: FeaturePriority;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  releaseId?: string;
}

export class ListFeaturesDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ default: 10 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({ enum: FeatureStatus })
  @IsEnum(FeatureStatus)
  @IsOptional()
  status?: FeatureStatus;

  @ApiPropertyOptional({ enum: FeaturePriority })
  @IsEnum(FeaturePriority)
  @IsOptional()
  priority?: FeaturePriority;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;
}
