import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Medecin } from './entities/medecin.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class MedecinsService {
  constructor(
    @InjectRepository(Medecin)
    private medecinRepo: Repository<Medecin>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findAll(specialite?: string) {
    const query = this.medecinRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.user', 'u')
      .where('m.estValide = :valide', { valide: true })
      .andWhere('u.isActive = :active', { active: true });

    if (specialite) {
      query.andWhere('m.specialite ILIKE :spec', { spec: `%${specialite}%` });
    }

    return query.getMany();
  }

  async findOne(id: string) {
    const medecin = await this.medecinRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!medecin) throw new NotFoundException('Médecin introuvable');
    return medecin;
  }

  async getMonProfil(userId: string) {
    const medecin = await this.medecinRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!medecin) throw new NotFoundException('Profil médecin introuvable');
    return medecin;
  }

  async updateProfil(userId: string, dto: any) {
    const medecin = await this.medecinRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!medecin) throw new NotFoundException('Profil introuvable');

    if (dto.specialite) medecin.specialite  = dto.specialite;
    if (dto.telephone)  medecin.telephone   = dto.telephone;
    if (dto.adresse)    medecin.adresse     = dto.adresse;
    if (dto.tarif)      medecin.tarif       = dto.tarif;
    if (dto.biographie) medecin.biographie  = dto.biographie;
    if (dto.ville)      medecin.ville       = dto.ville;

    if (dto.nom) {
      await this.userRepo.update(medecin.user.id, { nom: dto.nom });
    }

    return this.medecinRepo.save(medecin);
  }

  async getSpecialites() {
    const result = await this.medecinRepo
      .createQueryBuilder('m')
      .select('DISTINCT m.specialite', 'specialite')
      .where('m.estValide = :valide', { valide: true })
      .getRawMany();
    return result.map(r => r.specialite);
  }
}