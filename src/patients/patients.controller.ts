import {
  Controller, Get, Put,
  Body, Param, Request, UseGuards
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  constructor(private patientsService: PatientsService) {}

  @Get('profil')
  @UseGuards(RolesGuard)
  @Roles(Role.PATIENT)
  getMonProfil(@Request() req) {
    return this.patientsService.getMonProfil(req.user.id);
  }

  @Put('profil')
  @UseGuards(RolesGuard)
  @Roles(Role.PATIENT)
  updateProfil(@Request() req, @Body() dto: any) {
    return this.patientsService.updateProfil(req.user.id, dto);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN, Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }
}