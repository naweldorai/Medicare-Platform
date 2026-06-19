import {
  Entity, PrimaryGeneratedColumn, Column,
  OneToOne, JoinColumn, OneToMany
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  dateNaissance: Date;

  @Column({ nullable: true, length: 20 })
  telephone: string;

  @Column({ nullable: true, type: 'text' })
  adresse: string;

  @Column({ nullable: true, length: 5 })
  groupeSanguin: string;

  @Column({ type: 'simple-array', nullable: true })
  antecedents: string[];

  @Column({ type: 'simple-array', nullable: true })
  allergies: string[];
}