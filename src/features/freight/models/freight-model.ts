import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FreightType } from '../../../types/enums';

@Entity('freights')
export class FreightModel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'distance' })
  distance: number;

  @Column({ name: 'weight' })
  weight: number;

  @Column({
    type: 'enum',
    enum: FreightType,
    name: 'freight_type',
  })
  freightType: FreightType;

  @Column({ name: 'price' })
  price: number;

  @Column({ name: 'origin_zip_code' })
  originZipCode: string;

  @Column({ name: 'destination_zip_code' })
  destinationZipCode: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
