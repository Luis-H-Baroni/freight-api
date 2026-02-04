import { AppDataSource } from '../../../config/database';
import { TimeClockModel } from '../models/time-clock-model';
import { TimeClockType } from '../../../types/enums';
import { AppError } from '../../../middleware/error-middleware';

export class TimeClockService {
  private timeClockRepository = AppDataSource.getRepository(TimeClockModel);

  async clockIn(employeeId: number): Promise<TimeClockModel> {
    const lastClockIn = await this.timeClockRepository.findOne({
      where: { employeeId },
      order: { timestamp: 'DESC' as any },
    });

    if (lastClockIn && lastClockIn.type === TimeClockType.ENTRY) {
      throw new AppError(400, 'You are already clocked in. Please clock out first.');
    }

    const timeClock = this.timeClockRepository.create({
      employeeId,
      type: TimeClockType.ENTRY,
      timestamp: new Date(),
    });

    return this.timeClockRepository.save(timeClock);
  }

  async clockOut(employeeId: number): Promise<TimeClockModel> {
    const lastClockIn = await this.timeClockRepository.findOne({
      where: { employeeId },
      order: { timestamp: 'DESC' as any },
    });

    if (!lastClockIn || lastClockIn.type === TimeClockType.EXIT) {
      throw new AppError(400, 'You are not clocked in. Please clock in first.');
    }

    const timeClock = this.timeClockRepository.create({
      employeeId,
      type: TimeClockType.EXIT,
      timestamp: new Date(),
    });

    return this.timeClockRepository.save(timeClock);
  }

  async getEmployeeHistory(employeeId: number): Promise<TimeClockModel[]> {
    return this.timeClockRepository.find({
      where: { employeeId },
      order: { timestamp: 'DESC' as any },
    });
  }
}
