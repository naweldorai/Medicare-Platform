import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { MedecinsModule } from './medecins/medecins.module';
import { LaboratoireModule } from './laboratoire/laboratoire.module';
import { AdminModule } from './admin/admin.module';
import { RdvModule } from './rdv/rdv.module';
import { OrdonnancesModule } from './ordonnances/ordonnances.module';
import { ResultatsModule } from './resultats/resultats.module';
import { IaModule } from './ia/ia.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    // Config globale (.env)
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting (100 req/min)
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    // Base de données PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, // false en production
        logging: false,
      }),
    }),

    // Modules applicatifs
    AuthModule,
    UsersModule,
    PatientsModule,
    MedecinsModule,
    LaboratoireModule,
    AdminModule,
    RdvModule,
    OrdonnancesModule,
    ResultatsModule,
    IaModule,
    NotificationsModule,
  ],
})
export class AppModule {}