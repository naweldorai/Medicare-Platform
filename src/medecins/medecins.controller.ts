import {
  Controller, Get, Put, Body,
  Param, Query, Request, UseGuards
} from '@nestjs/common';
import { MedecinsService } from './medecins.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('medecins')
export class MedecinsController {
  constructor(private medecinsService: MedecinsService) {}

  // Public — liste tous les médecins validés
  @Get()
  findAll(@Query('specialite') specialite?: string) {
    return this.medecinsService.findAll(specialite);
  }

  // Public — liste des spécialités
  @Get('specialites')
  getSpecialites() {
    return this.medecinsService.getSpecialites();
  }

  // Médecin connecté — son propre profil
  @Get('profil')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MEDECIN)
  getMonProfil(@Request() req) {
    return this.medecinsService.getMonProfil(req.user.id);
  }

  // Médecin connecté — modifier son profil
  @Put('profil')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.MEDECIN)
  updateProfil(@Request() req, @Body() dto: any) {
    return this.medecinsService.updateProfil(req.user.id, dto);
  }

  // Public — un médecin par ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.medecinsService.findOne(id);
  }
}