import {
  Controller, Get, Post, Patch,
  Body, Param, Query, Request, UseGuards
} from '@nestjs/common';
import { RdvService } from './rdv.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('rdv')
@UseGuards(JwtAuthGuard)
export class RdvController {
  constructor(private rdvService: RdvService) {}

  // Patient — créer un RDV
  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.PATIENT)
  creerRdv(@Request() req, @Body() dto: any) {
    return this.rdvService.creerRdv(req.user.id, dto);
  }

  // Mes RDV (patient ou médecin)
  @Get('mes-rdv')
  getMesRdv(@Request() req) {
    return this.rdvService.getMesRdv(req.user.id, req.user.role);
  }

  // Médecin — RDV par statut
  @Get('par-statut')
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN)
  getRdvParStatut(@Request() req, @Query('statut') statut?: string) {
    return this.rdvService.getRdvParStatut(req.user.id, statut);
  }

  // Médecin — confirmer
  @Patch(':id/confirmer')
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN)
  confirmerRdv(@Param('id') id: string, @Request() req) {
    return this.rdvService.confirmerRdv(id, req.user.id);
  }

  // Annuler (patient ou médecin)
  @Patch(':id/annuler')
  annulerRdv(
    @Param('id') id: string,
    @Request() req,
    @Body('motif') motif: string,
  ) {
    return this.rdvService.annulerRdv(id, req.user.id, motif);
  }

  // Médecin — terminer
  @Patch(':id/terminer')
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN)
  terminerRdv(@Param('id') id: string, @Request() req) {
    return this.rdvService.terminerRdv(id, req.user.id);
  }

  // Un RDV par ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rdvService.findOne(id);
  }
}