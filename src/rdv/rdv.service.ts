import {
  Injectable, NotFoundException,
  ForbiddenException, BadRequestException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rdv } from './entities/rdv.entity';
import { User } from '../users/entities/user.entity';
import { StatutRDV, TypeRDV, Role } from '../common/enums';

@Injectable()
export class RdvService {
  constructor(
    @InjectRepository(Rdv)
    private rdvRepo: Repository<Rdv>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // Patient crée un RDV
  async creerRdv(patientId: string, dto: any) {
    const patient = await this.userRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient introuvable');

    const praticien = await this.userRepo.findOne({ where: { id: dto.praticienId } });
    if (!praticien) throw new NotFoundException('Praticien introuvable');

    const rdv = this.rdvRepo.create({
      patient,
      praticien,
      dateHeure: new Date(dto.dateHeure),
      motif: dto.motif,
      type: dto.type || TypeRDV.CONSULTATION,
      statut: StatutRDV.PENDING,
    });

    return this.rdvRepo.save(rdv);
  }

  // Mes RDV (patient ou médecin)
  async getMesRdv(userId: string, role: string) {
    const query = this.rdvRepo
      .createQueryBuilder('rdv')
      .leftJoinAndSelect('rdv.patient', 'patient')
      .leftJoinAndSelect('rdv.praticien', 'praticien')
      .orderBy('rdv.dateHeure', 'ASC');

    if (role === Role.PATIENT) {
      query.where('patient.id = :id', { id: userId });
    } else {
      query.where('praticien.id = :id', { id: userId });
    }

    return query.getMany();
  }

  // RDV par statut pour médecin
  async getRdvParStatut(medecinId: string, statut?: string) {
    const query = this.rdvRepo
      .createQueryBuilder('rdv')
      .leftJoinAndSelect('rdv.patient', 'patient')
      .leftJoinAndSelect('rdv.praticien', 'praticien')
      .where('praticien.id = :id', { id: medecinId })
      .orderBy('rdv.dateHeure', 'ASC');

    if (statut) {
      query.andWhere('rdv.statut = :statut', { statut });
    }

    return query.getMany();
  }

  // Confirmer un RDV (médecin)
  async confirmerRdv(rdvId: string, medecinId: string) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: { patient: true, praticien: true },
    });
    if (!rdv) throw new NotFoundException('RDV introuvable');
    if (rdv.praticien.id !== medecinId)
      throw new ForbiddenException('Non autorisé');
    if (rdv.statut !== StatutRDV.PENDING)
      throw new BadRequestException('RDV déjà traité');

    rdv.statut = StatutRDV.CONFIRME;
    return this.rdvRepo.save(rdv);
  }

  // Annuler un RDV
  async annulerRdv(rdvId: string, userId: string, motif: string) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: { patient: true, praticien: true },
    });
    if (!rdv) throw new NotFoundException('RDV introuvable');

    const isPatient   = rdv.patient.id   === userId;
    const isMedecin   = rdv.praticien.id === userId;
    if (!isPatient && !isMedecin)
      throw new ForbiddenException('Non autorisé');

    rdv.statut          = StatutRDV.ANNULE;
    rdv.motifAnnulation = motif;
    rdv.dateAnnulation  = new Date();
    return this.rdvRepo.save(rdv);
  }

  // Terminer un RDV (médecin)
  async terminerRdv(rdvId: string, medecinId: string) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: { patient: true, praticien: true },
    });
    if (!rdv) throw new NotFoundException('RDV introuvable');
    if (rdv.praticien.id !== medecinId)
      throw new ForbiddenException('Non autorisé');

    rdv.statut = StatutRDV.TERMINE;
    return this.rdvRepo.save(rdv);
  }

  // Un RDV par ID
  async findOne(id: string) {
    const rdv = await this.rdvRepo.findOne({
      where: { id },
      relations: { patient: true, praticien: true },
    });
    if (!rdv) throw new NotFoundException('RDV introuvable');
    return rdv;
  }
}