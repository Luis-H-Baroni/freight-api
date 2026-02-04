import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../../orders/models/order-model';
import { OrderStatus } from '../../../types/enums';
import { UserRole } from '../../../types/enums';
import { AppError } from '../../../middleware/error-middleware';

export class StatisticsService {
  private orderRepository = AppDataSource.getRepository(OrderModel);

  async getDailyOrderCount(userRole?: string): Promise<number> {
    if (userRole !== UserRole.MANAGER) {
      throw new AppError(403, 'Insufficient permissions');
    }
    const today = new Date();
    const startDate = new Date(today);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 1);
    endDate.setHours(0, 0, 0, 0);

    const statuses = [
      OrderStatus.PAID,
      OrderStatus.SHIPPED,
      OrderStatus.CONFIRMED,
      OrderStatus.DELIVERED,
    ];

    const result = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.status IN (:...statuses)', { statuses })
      .andWhere('order.createdAt >= :startDate', { startDate })
      .andWhere('order.createdAt < :endDate', { endDate })
      .getCount();

    return result;
  }
}
