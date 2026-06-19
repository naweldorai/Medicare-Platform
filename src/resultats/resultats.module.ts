import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResultatsController } from './resultats.controller';
import { ResultatsService } from './resultats.service';
import { Resultat } from './entities/resultat.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Resultat, User])],
  controllers: [ResultatsController],
  providers: [ResultatsService],
  exports: [TypeOrmModule, ResultatsService],
})
export class ResultatsModule {}