import {
  Injectable, ConflictException,
  UnauthorizedException, NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Medecin } from '../medecins/entities/medecin.entity';
import { Laboratoire } from '../laboratoire/entities/laboratoire.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role } from '../common/enums';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
    @InjectRepository(Medecin)
    private medecinRepo: Repository<Medecin>,
    @InjectRepository(Laboratoire)
    private laboRepo: Repository<Laboratoire>,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    // Vérifier email unique
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email déjà utilisé');

    // Hasher le mot de passe
    const hash = await bcrypt.hash(dto.motDePasse, 12);

    // Créer l'utilisateur
    const user = this.userRepo.create({
      nom: dto.nom,
      email: dto.email,
      motDePasse: hash,
      role: dto.role,
    });
    await this.userRepo.save(user);

    // Créer le profil selon le rôle
    if (dto.role === Role.PATIENT) {
      const patient = this.patientRepo.create({ user });
      await this.patientRepo.save(patient);
    } else if (dto.role === Role.MEDECIN) {
      const medecin = this.medecinRepo.create({
        user,
        specialite: 'À définir',
        numeroOrdre: `ORD-${Date.now()}`,
      });
      await this.medecinRepo.save(medecin);
    } else if (dto.role === Role.LABORATOIRE) {
      const labo = this.laboRepo.create({
        user,
        nomLabo: dto.nom,
        adresse: 'À définir',
      });
      await this.laboRepo.save(labo);
    }

    return this.generateTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');
    if (!user.isActive) throw new UnauthorizedException('Compte suspendu');

    const valid = await bcrypt.compare(dto.motDePasse, user.motDePasse);
    if (!valid) throw new UnauthorizedException('Email ou mot de passe incorrect');

    return this.generateTokens(user);
  }

  async getMe(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    const { motDePasse, ...result } = user;
    return result;
  }

  private generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN'),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        role: user.role,
      },
    };
  }
}