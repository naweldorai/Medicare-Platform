import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { StatutRDV, TypeRDV } from '../../common/enums';

@Entity('rendez_vous')
export class Rdv {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'praticien_id' })
  praticien: User;

  @Column()
  dateHeure: Date;

  @Column({ type: 'enum', enum: StatutRDV, default: StatutRDV.PENDING })
  statut: StatutRDV;

  @Column({ type: 'text', nullable: true })
  motif: string;

  @Column({ type: 'enum', enum: TypeRDV })
  type: TypeRDV;

  @Column({ type: 'text', nullable: true })
  motifAnnulation: string;

  @Column({ nullable: true })
  dateAnnulation: Date;

  @CreateDateColumn()
  createdAt: Date;
}