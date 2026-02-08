import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReleasesService } from './releases.service';
import { CreateReleaseDto, UpdateReleaseDto } from './dto/release.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Releases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('releases')
export class ReleasesController {
  constructor(private readonly releasesService: ReleasesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new release' })
  create(@Request() req: any, @Body() dto: CreateReleaseDto) {
    return this.releasesService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all releases' })
  findAll() {
    return this.releasesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a release by ID' })
  findOne(@Param('id') id: string) {
    return this.releasesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a release' })
  update(@Param('id') id: string, @Body() dto: UpdateReleaseDto) {
    return this.releasesService.update(id, dto);
  }

  @Post(':id/deploy')
  @ApiOperation({ summary: 'Trigger deployment for a release' })
  deploy(@Param('id') id: string) {
    return this.releasesService.deploy(id);
  }

  @Get(':id/deployments/:deploymentId')
  @ApiOperation({ summary: 'Get deployment status' })
  getDeploymentStatus(
    @Param('id') releaseId: string,
    @Param('deploymentId') deploymentId: string,
  ) {
    return this.releasesService.getDeploymentStatus(releaseId, deploymentId);
  }
}
