import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FreightType } from '../../../types/enums';
import { OrderStatus } from '../../../types/enums';
import { PaymentMethod } from '../../../types/enums';
import { UserModel } from '../../users/models/user-model';

@Entity('orders')
export class OrderModel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => UserModel)
  @JoinColumn({ name: 'user_id' })
  user: UserModel;

  @Column({ name: 'origin_zip_code' })
  originZipCode: string;

  @Column({ name: 'destination_zip_code' })
  destinationZipCode: string;

  @Column({ name: 'weight', type: 'float' })
  weight: number;

  @Column({
    type: 'enum',
    enum: FreightType,
    name: 'freight_type',
  })
  freightType: FreightType;

  @Column({ name: 'distance' })
  distance: number;

  @Column({ name: 'price' })
  price: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
    name: 'status',
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
    name: 'payment_method',
  })
  paymentMethod: PaymentMethod | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
