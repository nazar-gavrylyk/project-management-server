import { BadRequestException } from '@nestjs/common';
import { startOfDay } from 'date-fns';

export const isDateBefore = ({
  deadLine,
  message = "You can't select this date",
}: {
  createdAt: string | Date;
  deadLine?: string;
  message?: string;
}) => {
  // An omitted/empty deadline means "no deadline" and is allowed.
  if (!deadLine) {
    return;
  }

  const deadlineDate = new Date(deadLine);

  if (Number.isNaN(deadlineDate.getTime())) {
    throw new BadRequestException(message);
  }

  // Reject any deadline before today. The previous check only rejected
  // deadlines before the record was created or exactly yesterday, so a
  // deadline two days in the past (on an older record) was accepted.
  if (deadlineDate < startOfDay(new Date())) {
    throw new BadRequestException(message);
  }
};
