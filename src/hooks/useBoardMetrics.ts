import { useMemo } from 'react';
import { differenceInCalendarDays, isPast } from 'date-fns';
import { BoardState } from '../types/board';

const SOON_THRESHOLD_DAYS = 2;

export interface BoardMetrics {
  totalTasks: number;
  overdueTasks: number;
  dueSoonTasks: number;
}

export const useBoardMetrics = (board: BoardState): BoardMetrics => useMemo(() => {
  let totalTasks = 0;
  let overdueTasks = 0;
  let dueSoonTasks = 0;

  board.columns.forEach((column) => {
    column.tasks.forEach((task) => {
      totalTasks += 1;
      const deadline = new Date(task.deadline);
      if (isPast(deadline)) {
        overdueTasks += 1;
        return;
      }
      if (differenceInCalendarDays(deadline, new Date()) <= SOON_THRESHOLD_DAYS) {
        dueSoonTasks += 1;
      }
    });
  });

  return { totalTasks, overdueTasks, dueSoonTasks };
}, [board]);
