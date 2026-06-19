import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LaboratoireController } from './laboratoire.controller';
import { LaboratoireService } from './laboratoire.service';
import { Laboratoire } from './entities/laboratoire.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Laboratoire, User])],
  controllers: [LaboratoireController],
  providers: [LaboratoireService],
  exports: [TypeOrmModule, LaboratoireService],
})
export class LaboratoireModule {}