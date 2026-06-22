import type { PlatformConfig, TelegramNotifierConfig } from '../../core/src/manifest.js';

export interface TelegramMessage {
  chatId: string | null;
  text: string;
  disableWebPagePreview: boolean;
  parseMode: 'Markdown' | 'HTML' | null;
}

export interface TelegramDispatchPlan extends TelegramMessage {
  enabled: boolean;
  sendUrl: string | null;
  reason: string;
}

export function resolveTelegramConfig(config: PlatformConfig): TelegramNotifierConfig {
  return config.telegram ?? {};
}

export function formatTelegramMessage(title: string, body: string, chatId: string | null = null): TelegramMessage {
  return {
    chatId,
    text: [title, '', body].join('\n').trim(),
    disableWebPagePreview: true,
    parseMode: null,
  };
}

export function planTelegramDispatch(
  config: PlatformConfig,
  message: TelegramMessage,
  confirmed = false,
): TelegramDispatchPlan {
  const telegram = resolveTelegramConfig(config);
  const enabled = telegram.enabled ?? false;
  const hasCredentials = Boolean(telegram.botToken && telegram.chatId);
  const sendUrl = hasCredentials ? `https://api.telegram.org/bot${telegram.botToken}/sendMessage` : null;

  if (!enabled) {
    return {
      ...message,
      enabled: false,
      sendUrl: null,
      reason: 'Telegram notifier is disabled',
    };
  }

  if (!hasCredentials) {
    return {
      ...message,
      enabled: false,
      sendUrl: null,
      reason: 'Telegram credentials are missing',
    };
  }

  return {
    ...message,
    chatId: message.chatId ?? telegram.chatId ?? null,
    enabled: confirmed,
    sendUrl,
    reason: confirmed ? 'Confirmed send' : 'Confirmation required before sending',
  };
}

export function formatTelegramPreview(config: PlatformConfig, message: TelegramMessage): string {
  return JSON.stringify(
    {
      telegram: resolveTelegramConfig(config),
      message,
    },
    null,
    2,
  );
}
