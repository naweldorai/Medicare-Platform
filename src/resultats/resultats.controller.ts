import {
  Controller, Get, Post, Patch,
  Body, Param, Request, UseGuards
} from '@nestjs/common';
import { ResultatsService } from './resultats.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('resultats')
@UseGuards(JwtAuthGuard)
export class ResultatsController {
  constructor(private resultatsService: ResultatsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.LABORATOIRE)
  saisir(@Request() req, @Body() dto: any) {
    return this.resultatsService.saisir(req.user.id, dto);
  }

  @Patch(':id/transmettre')
  @UseGuards(RolesGuard)
  @Roles(Role.LABORATOIRE)
  transmettre(@Param('id') id: string, @Request() req) {
    return this.resultatsService.transmettre(id, req.user.id);
  }

  @Get('mes-resultats')
  @UseGuards(RolesGuard)
  @Roles(Role.PATIENT)
  getMesResultats(@Request() req) {
    return this.resultatsService.getMesResultats(req.user.id);
  }

  @Get('labo')
  @UseGuards(RolesGuard)
  @Roles(Role.LABORATOIRE)
  getResultatsLabo(@Request() req) {
    return this.resultatsService.getResultatsLabo(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.resultatsService.findOne(id, req.user.id);
  }
}