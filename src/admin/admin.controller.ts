import {
  Controller, Get, Patch,
  Param, Query, Request, UseGuards
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  findAllUsers(@Query('role') role?: string) {
    return this.adminService.findAllUsers(role);
  }

  @Get('en-attente/medecins')
  getMedecinsEnAttente() {
    return this.adminService.getMedecinsEnAttente();
  }

  @Get('en-attente/labos')
  getLabosEnAttente() {
    return this.adminService.getLabosEnAttente();
  }

  @Patch('valider/medecin/:id')
  validerMedecin(@Param('id') id: string) {
    return this.adminService.validerMedecin(id);
  }

  @Patch('valider/labo/:id')
  validerLabo(@Param('id') id: string) {
    return this.adminService.validerLabo(id);
  }

  @Patch('suspendre/:id')
  suspendreUser(@Param('id') id: string) {
    return this.adminService.suspendreUser(id);
  }

  @Patch('reactiver/:id')
  reactiverUser(@Param('id') id: string) {
    return this.adminService.reactiverUser(id);
  }
}