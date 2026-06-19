import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ordonnance } from './entities/ordonnance.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class OrdonnancesService {
  constructor(
    @InjectRepository(Ordonnance)
    private ordoRepo: Repository<Ordonnance>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async creer(medecinId: string, dto: any) {
    const medecin = await this.userRepo.findOne({ where: { id: medecinId } });
    if (!medecin) throw new NotFoundException('Médecin introuvable');

    const patient = await this.userRepo.findOne({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient introuvable');

    const ordo = this.ordoRepo.create({
      medecin:        medecin,
      patient:        patient,
      rdvId:          dto.rdvId,
      medicaments:    dto.medicaments,
      instructions:   dto.instructions,
      typeOrdonnance: dto.typeOrdonnance,
    });

    return this.ordoRepo.save(ordo);
  }

  async getMesOrdonnances(patientId: string) {
    return this.ordoRepo.find({
      where: { patient: { id: patientId } },
      relations: { medecin: true, patient: true },
      order: { dateEmission: 'DESC' },
    });
  }

  async getOrdonnancesMedecin(medecinId: string) {
    return this.ordoRepo.find({
      where: { medecin: { id: medecinId } },
      relations: { medecin: true, patient: true },
      order: { dateEmission: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const ordo = await this.ordoRepo.findOne({
      where: { id },
      relations: { medecin: true, patient: true },
    });
    if (!ordo) throw new NotFoundException('Ordonnance introuvable');

    const autorise = ordo.patient.id === userId || ordo.medecin.id === userId;
    if (!autorise) throw new ForbiddenException('Non autorisé');

    return ordo;
  }
}