import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../common/constants/roles.enum.js';
import {
  CurrentUser,
  type CurrentUserData,
} from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CouponsService } from './coupons.service.js';
import {
  CampaignStatusDto,
  CouponCodeStatusDto,
  CouponPageQueryDto,
  CreateCampaignDto,
  CreateCouponCodeDto,
  GenerateCouponCodesDto,
  UpdateCampaignDto,
} from './dto/coupon.dto.js';

@ApiTags('Coupons')
@ApiBearerAuth()
@Controller('manage/coupons')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class CouponsController {
  constructor(private readonly coupons: CouponsService) {}
  @Get() list(@Query() query: CouponPageQueryDto) {
    return this.coupons.listCampaigns(query);
  }
  @Post() create(
    @Body() dto: CreateCampaignDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.createCampaign(dto, user.userId);
  }
  @Patch('codes/:id/status') codeStatus(
    @Param('id') id: string,
    @Body() dto: CouponCodeStatusDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.setCodeStatus(id, dto.status, user.userId);
  }
  @Get(':id') detail(@Param('id') id: string) {
    return this.coupons.detail(id);
  }
  @Delete('codes/:id') deleteCode(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.deleteCode(id, user.userId);
  }
  @Post('codes/:id/restore') restoreCode(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.restoreCode(id, user.userId);
  }
  @Delete(':id') deleteCampaign(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.deleteCampaign(id, user.userId);
  }
  @Post(':id/restore') restoreCampaign(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.restoreCampaign(id, user.userId);
  }
  @Patch(':id') update(
    @Param('id') id: string,
    @Body() dto: UpdateCampaignDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.updateCampaign(id, dto, user.userId);
  }
  @Patch(':id/status') status(
    @Param('id') id: string,
    @Body() dto: CampaignStatusDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.setCampaignStatus(id, dto.status, user.userId);
  }
  @Get(':id/codes') codes(
    @Param('id') id: string,
    @Query() query: CouponPageQueryDto,
  ) {
    return this.coupons.listCodes(id, query);
  }
  @Post(':id/codes') createCode(
    @Param('id') id: string,
    @Body() dto: CreateCouponCodeDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.createCode(id, dto, user.userId);
  }
  @Post(':id/codes/generate') generate(
    @Param('id') id: string,
    @Body() dto: GenerateCouponCodesDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.coupons.generateCodes(id, dto, user.userId);
  }
  @Get(':id/history') history(
    @Param('id') id: string,
    @Query() query: CouponPageQueryDto,
  ) {
    return this.coupons.history(id, query);
  }
}
