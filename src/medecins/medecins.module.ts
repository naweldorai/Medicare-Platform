import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedecinsController } from './medecins.controller';
import { MedecinsService } from './medecins.service';
import { Medecin } from './entities/medecin.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Medecin, User])],
  controllers: [MedecinsController],
  providers: [MedecinsService],
  exports: [TypeOrmModule, MedecinsService],
})
export class MedecinsModule {}