import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn, CreateDateColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Expediteur } from '../../common/enums';

@Entity('messages_chat')
export class MessageChat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sessionId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  patient: User;

  @Column({ type: 'text' })
  contenu: string;

  @Column({ type: 'enum', enum: Expediteur })
  expediteur: Expediteur;

  @CreateDateColumn()
  dateHeure: Date;
}