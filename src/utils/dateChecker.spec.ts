import { BadRequestException } from '@nestjs/common';
import { isDateBefore } from './dateChecker';

describe('isDateBefore', () => {
  it('allows a future deadline', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(() =>
      isDateBefore({
        createdAt: new Date(),
        deadLine: tomorrow.toISOString(),
      }),
    ).not.toThrow();
  });

  it('rejects a deadline before the record was created', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    expect(() =>
      isDateBefore({
        createdAt: new Date(),
        deadLine: yesterday.toISOString(),
      }),
    ).toThrow(BadRequestException);
  });
});
