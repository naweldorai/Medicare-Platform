import {
  Controller, Get, Put,
  Body, Param, Request, UseGuards
} from '@nestjs/common';
import { LaboratoireService } from './laboratoire.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('laboratoire')
export class LaboratoireController {
  constructor(private laboratoireService: LaboratoireService) {}

  @Get()
  findAll() {
    return this.laboratoireService.findAll();
  }

  @Get('profil')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LABORATOIRE)
  getMonProfil(@Request() req) {
    return this.laboratoireService.getMonProfil(req.user.id);
  }

  @Put('profil')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LABORATOIRE)
  updateProfil(@Request() req, @Body() dto: any) {
    return this.laboratoireService.updateProfil(req.user.id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.laboratoireService.findOne(id);
  }
}