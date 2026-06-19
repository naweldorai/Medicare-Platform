import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Medecin } from '../medecins/entities/medecin.entity';
import { Laboratoire } from '../laboratoire/entities/laboratoire.entity';
import { Role } from '../common/enums';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Medecin)
    private medecinRepo: Repository<Medecin>,
    @InjectRepository(Laboratoire)
    private laboRepo: Repository<Laboratoire>,
  ) {}

  // Tous les utilisateurs
  async findAllUsers(role?: string) {
    const where = role ? { role: role as Role } : {};
    return this.userRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  // Médecins en attente de validation
  async getMedecinsEnAttente() {
    return this.medecinRepo.find({
      where: { estValide: false },
      relations: { user: true },
    });
  }

  // Labos en attente de validation
  async getLabosEnAttente() {
    return this.laboRepo.find({
      where: { estValide: false },
      relations: { user: true },
    });
  }

  // Valider un médecin
  async validerMedecin(id: string) {
    const medecin = await this.medecinRepo.findOne({ where: { id } });
    if (!medecin) throw new NotFoundException('Médecin introuvable');
    medecin.estValide = true;
    return this.medecinRepo.save(medecin);
  }

  // Valider un laboratoire
  async validerLabo(id: string) {
    const labo = await this.laboRepo.findOne({ where: { id } });
    if (!labo) throw new NotFoundException('Laboratoire introuvable');
    labo.estValide = true;
    return this.laboRepo.save(labo);
  }

  // Suspendre un utilisateur
  async suspendreUser(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    user.isActive = false;
    return this.userRepo.save(user);
  }

  // Réactiver un utilisateur
  async reactiverUser(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    user.isActive = true;
    return this.userRepo.save(user);
  }

  // Statistiques globales
  async getStats() {
    const totalUsers     = await this.userRepo.count();
    const totalPatients  = await this.userRepo.count({ where: { role: Role.PATIENT } });
    const totalMedecins  = await this.medecinRepo.count({ where: { estValide: true } });
    const totalLabos     = await this.laboRepo.count({ where: { estValide: true } });
    const enAttente      = await this.medecinRepo.count({ where: { estValide: false } });

    return {
      totalUsers,
      totalPatients,
      totalMedecins,
      totalLabos,
      enAttente,
    };
  }
}