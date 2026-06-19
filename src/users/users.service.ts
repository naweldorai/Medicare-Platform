import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async findAll() {
    return this.userRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    const { motDePasse, ...result } = user;
    return result;
  }

  async updatePassword(id: string, newPassword: string) {
    const bcrypt = await import('bcrypt');
    const hash = await bcrypt.hash(newPassword, 12);
    await this.userRepo.update(id, { motDePasse: hash });
    return { message: 'Mot de passe mis à jour' };
  }
}