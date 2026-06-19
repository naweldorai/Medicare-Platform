import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IaController } from './ia.controller';
import { IaService } from './ia.service';
import { RagService } from './rag.service';
import { AnalyseIa } from './entities/analyse-ia.entity';
import { MessageChat } from './entities/message-chat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AnalyseIa, MessageChat])],
  controllers: [IaController],
  providers: [IaService, RagService],
  exports: [TypeOrmModule],
})
export class IaModule {}