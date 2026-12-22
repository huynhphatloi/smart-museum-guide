import { ValidationPipe } from '@nestjs/common';
import { UpdateAnalyticsSettingsDto } from './analytics.dto';

describe('Analytics multiplier validation', () => {
  const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
  const transform = (value: unknown) =>
    pipe.transform(value, { type: 'body', metatype: UpdateAnalyticsSettingsDto });

  it.each([1, 2, 100])('accepts integer multiplier %s', async (visitMultiplier) => {
    await expect(transform({ visitMultiplier })).resolves.toMatchObject({ visitMultiplier });
  });
  it.each([0, -1, 101, 1.5, '2', null, true, undefined])(
    'rejects invalid multiplier %s',
    async (visitMultiplier) => {
      await expect(transform({ visitMultiplier })).rejects.toThrow();
    },
  );
  it('does not accept client-supplied counts or settings identifiers', async () => {
    await expect(transform({ visitMultiplier: 2, id: 'other', visits: 200 })).rejects.toThrow();
  });
});
