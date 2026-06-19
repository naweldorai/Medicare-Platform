import {
  Controller, Get, Post,
  Body, Param, Request, UseGuards
} from '@nestjs/common';
import { OrdonnancesService } from './ordonnances.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('ordonnances')
@UseGuards(JwtAuthGuard)
export class OrdonnancesController {
  constructor(private ordonnancesService: OrdonnancesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN)
  creer(@Request() req, @Body() dto: any) {
    return this.ordonnancesService.creer(req.user.id, dto);
  }

  @Get('mes-ordonnances')
  @UseGuards(RolesGuard)
  @Roles(Role.PATIENT)
  getMesOrdonnances(@Request() req) {
    return this.ordonnancesService.getMesOrdonnances(req.user.id);
  }

  @Get('medecin')
  @UseGuards(RolesGuard)
  @Roles(Role.MEDECIN)
  getOrdonnancesMedecin(@Request() req) {
    return this.ordonnancesService.getOrdonnancesMedecin(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.ordonnancesService.findOne(id, req.user.id);
  }
}