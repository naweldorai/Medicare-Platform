import {
  Entity, PrimaryGeneratedColumn, Column,
  OneToOne, JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('medecins')
export class Medecin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ length: 100 })
  specialite: string;

  @Column({ unique: true, length: 50 })
  numeroOrdre: string;

  @Column({ nullable: true, type: 'text' })
  adresse: string;

  @Column({ nullable: true, length: 20 })
  telephone: string;

  @Column({ default: false })
  estValide: boolean;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  tarif: number;

  @Column({ nullable: true, type: 'text' })
  biographie: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ nullable: true, length: 100 })
  ville: string;

  @Column({ default: 0 })
  nombreConsultations: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  note: number;
}