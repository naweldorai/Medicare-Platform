import {
  Entity, PrimaryGeneratedColumn, Column,
  OneToOne, JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('laboratoires')
export class Laboratoire {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ length: 200 })
  nomLabo: string;

  @Column({ type: 'text' })
  adresse: string;

  @Column({ nullable: true, length: 20 })
  telephone: string;

  @Column({ default: false })
  estValide: boolean;

  @Column({ type: 'simple-array', nullable: true })
  typesAnalyses: string[];

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;
}