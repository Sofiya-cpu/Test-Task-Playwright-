import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { FeaturesService } from "./features.service";
import {
  CreateFeatureDto,
  UpdateFeatureDto,
  ListFeaturesDto,
} from "./dto/feature.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@ApiTags("Features")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("features")
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @Post()
  @ApiOperation({ summary: "Create a new feature" })
  create(@Request() req: any, @Body() dto: CreateFeatureDto) {
    return this.featuresService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: "List all features (paginated)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "status", required: false })
  @ApiQuery({ name: "priority", required: false })
  @ApiQuery({ name: "search", required: false })
  findAll(@Query() query: ListFeaturesDto) {
    return this.featuresService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a feature by ID" })
  findOne(@Param("id") id: string) {
    return this.featuresService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a feature" })
  update(@Param("id") id: string, @Body() dto: UpdateFeatureDto) {
    return this.featuresService.update(id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a feature (soft delete)" })
  remove(@Param("id") id: string) {
    return this.featuresService.remove(id);
  }
}
