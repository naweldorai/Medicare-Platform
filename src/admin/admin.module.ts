import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../users/entities/user.entity';
import { Medecin } from '../medecins/entities/medecin.entity';
import { Laboratoire } from '../laboratoire/entities/laboratoire.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Medecin, Laboratoire])],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [TypeOrmModule, AdminService],
})
export class AdminModule {}