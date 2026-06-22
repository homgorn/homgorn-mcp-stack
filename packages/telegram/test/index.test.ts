import { describe, expect, it } from 'vitest';
import { formatTelegramMessage, formatTelegramPreview, planTelegramDispatch } from '../src/index.js';

describe('telegram layer', () => {
  it('formats a preview without sending', () => {
    const message = formatTelegramMessage('Kwork update', 'New competitor snapshot');
    expect(message.text).toContain('Kwork update');

    const preview = formatTelegramPreview(
      {
        platformName: 'Test',
        telegram: {
          enabled: true,
        },
        adapters: [],
      },
      message,
    );

    expect(preview).toContain('telegram');
  });

  it('requires confirmation and credentials before sending', () => {
    const plan = planTelegramDispatch(
      {
        platformName: 'Test',
        telegram: {
          enabled: true,
          botToken: '123:abc',
          chatId: '42',
        },
        adapters: [],
      },
      formatTelegramMessage('Kwork update', 'New order'),
    );

    expect(plan.enabled).toBe(false);
    expect(plan.sendUrl).toBe('https://api.telegram.org/bot123:abc/sendMessage');
  });
});
