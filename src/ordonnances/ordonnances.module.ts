import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdonnancesController } from './ordonnances.controller';
import { OrdonnancesService } from './ordonnances.service';
import { Ordonnance } from './entities/ordonnance.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ordonnance, User])],
  controllers: [OrdonnancesController],
  providers: [OrdonnancesService],
  exports: [TypeOrmModule, OrdonnancesService],
})
export class OrdonnancesModule {}