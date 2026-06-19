import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RdvController } from './rdv.controller';
import { RdvService } from './rdv.service';
import { Rdv } from './entities/rdv.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Rdv, User])],
  controllers: [RdvController],
  providers: [RdvService],
  exports: [TypeOrmModule, RdvService],
})
export class RdvModule {}