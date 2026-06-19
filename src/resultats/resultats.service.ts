import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resultat } from './entities/resultat.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ResultatsService {
  constructor(
    @InjectRepository(Resultat)
    private resultatRepo: Repository<Resultat>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async saisir(laboId: string, dto: any) {
    const labo = await this.userRepo.findOne({ where: { id: laboId } });
    if (!labo) throw new NotFoundException('Laboratoire introuvable');

    const patient = await this.userRepo.findOne({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient introuvable');

    const resultat = this.resultatRepo.create({
      labo:           labo,
      patient:        patient,
      prescriptionId: dto.prescriptionId,
      dateAnalyse:    new Date(dto.dateAnalyse),
      typeAnalyse:    dto.typeAnalyse,
      valeurs:        dto.valeurs,
      interpretation: dto.interpretation,
    });

    return this.resultatRepo.save(resultat);
  }

  async transmettre(resultatId: string, laboId: string) {
    const resultat = await this.resultatRepo.findOne({
      where: { id: resultatId },
      relations: { labo: true, patient: true },
    });
    if (!resultat) throw new NotFoundException('Résultat introuvable');
    if (resultat.labo.id !== laboId) throw new ForbiddenException('Non autorisé');

    resultat.transmisLe = new Date();
    return this.resultatRepo.save(resultat);
  }

  async getMesResultats(patientId: string) {
    return this.resultatRepo.find({
      where: { patient: { id: patientId } },
      relations: { labo: true, patient: true },
      order: { createdAt: 'DESC' },
    });
  }

  async getResultatsLabo(laboId: string) {
    return this.resultatRepo.find({
      where: { labo: { id: laboId } },
      relations: { labo: true, patient: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const resultat = await this.resultatRepo.findOne({
      where: { id },
      relations: { labo: true, patient: true },
    });
    if (!resultat) throw new NotFoundException('Résultat introuvable');

    const autorise = resultat.patient.id === userId || resultat.labo.id === userId;
    if (!autorise) throw new ForbiddenException('Non autorisé');

    return resultat;
  }
}