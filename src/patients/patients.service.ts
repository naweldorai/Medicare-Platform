import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './entities/patient.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async getMonProfil(userId: string) {
    const patient = await this.patientRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!patient) throw new NotFoundException('Profil patient introuvable');
    return patient;
  }

  async updateProfil(userId: string, dto: any) {
    const patient = await this.patientRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!patient) throw new NotFoundException('Profil introuvable');

    if (dto.dateNaissance) patient.dateNaissance = dto.dateNaissance;
    if (dto.telephone)     patient.telephone     = dto.telephone;
    if (dto.adresse)       patient.adresse       = dto.adresse;
    if (dto.groupeSanguin) patient.groupeSanguin = dto.groupeSanguin;
    if (dto.antecedents)   patient.antecedents   = dto.antecedents;
    if (dto.allergies)     patient.allergies     = dto.allergies;

    if (dto.nom) {
      await this.userRepo.update(patient.user.id, { nom: dto.nom });
    }

    return this.patientRepo.save(patient);
  }

  async findOne(id: string) {
    const patient = await this.patientRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!patient) throw new NotFoundException('Patient introuvable');
    return patient;
  }
}