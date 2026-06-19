import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('resultats_analyses')
export class Resultat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'labo_id' })
  labo: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  @Column({ nullable: true })
  prescriptionId: string;

  @Column()
  dateAnalyse: Date;

  @Column({ length: 100 })
  typeAnalyse: string;

  @Column({ type: 'jsonb' })
  valeurs: object;

  @Column({ type: 'text', nullable: true })
  interpretation: string;

  @Column({ nullable: true })
  transmisLe: Date;

  @CreateDateColumn()
  createdAt: Date;
}