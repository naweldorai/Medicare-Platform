import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TypeOrdonnance } from '../../common/enums';

@Entity('ordonnances')
export class Ordonnance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'medecin_id' })
  medecin: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  @Column({ nullable: true })
  rdvId: string;

  @Column({ type: 'jsonb' })
  medicaments: object;

  @Column({ type: 'text', nullable: true })
  instructions: string;

  @Column({ type: 'enum', enum: TypeOrdonnance })
  typeOrdonnance: TypeOrdonnance;

  @CreateDateColumn()
  dateEmission: Date;
}