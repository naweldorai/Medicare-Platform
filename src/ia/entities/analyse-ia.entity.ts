import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { NiveauUrgence } from '../../common/enums';

@Entity('analyses_ia')
export class AnalyseIa {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  @Column({ type: 'text' })
  symptomes: string;

  @Column({ nullable: true, length: 100 })
  specialiteRecommandee: string;

  @Column({ type: 'enum', enum: NiveauUrgence, nullable: true })
  niveauUrgence: NiveauUrgence;

  @Column({ type: 'text', nullable: true })
  rapport: string;

  @CreateDateColumn()
  createdAt: Date;
}