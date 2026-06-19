import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratoire } from './entities/laboratoire.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class LaboratoireService {
  constructor(
    @InjectRepository(Laboratoire)
    private laboRepo: Repository<Laboratoire>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findAll() {
    return this.laboRepo.find({
      where: { estValide: true },
      relations: { user: true },
    });
  }

  async getMonProfil(userId: string) {
    const labo = await this.laboRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!labo) throw new NotFoundException('Profil laboratoire introuvable');
    return labo;
  }

  async updateProfil(userId: string, dto: any) {
    const labo = await this.laboRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!labo) throw new NotFoundException('Profil introuvable');

    if (dto.nomLabo)       labo.nomLabo       = dto.nomLabo;
    if (dto.adresse)       labo.adresse       = dto.adresse;
    if (dto.telephone)     labo.telephone     = dto.telephone;
    if (dto.typesAnalyses) labo.typesAnalyses = dto.typesAnalyses;

    if (dto.nom) {
      await this.userRepo.update(labo.user.id, { nom: dto.nom });
    }

    return this.laboRepo.save(labo);
  }

  async findOne(id: string) {
    const labo = await this.laboRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!labo) throw new NotFoundException('Laboratoire introuvable');
    return labo;
  }
}