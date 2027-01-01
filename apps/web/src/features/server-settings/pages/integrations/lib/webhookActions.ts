import { APIError, ErrorCode } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import type { APIWebhook } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { editNewWebhook } from './integrationsView';

// eslint-disable-next-line text/no-hardcoded-text -- They're the same in every language.
const DEFAULT_NAMES = ['Spidey Bot', 'Captain Hook'];

const showError = defineAlert(({ title, text }: { title: PlainMessage; text: PlainMessage }) => ({
  title: intl.string(title),
  subtitle: intl.string(text),
}));

const isRateLimited = (error: unknown) => error instanceof APIError && error.status === 429;

const getCreateError = (error: unknown) => {
  if (error instanceof APIError && error.code === ErrorCode.TooManyWebhooks) {
    return t.WEBHOOK_ERROR_MAX_WEBHOOKS_REACHED;
  }

  return isRateLimited(error) ? t.WEBHOOK_ERROR_CREATING_WEBHOOK_RATE_LIMIT : t.WEBHOOK_ERROR_INTERNAL_SERVER_ERROR;
};

export const createWebhook = async (guildId: string, channelId: string) => {
  const name = DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)]!;

  try {
    const { id } = await client.integrations.createWebhook(guildId, channelId, name);

    editNewWebhook(id);
  } catch (error) {
    void showError.open({ title: t.WEBHOOK_ERROR_CREATING_WEBHOOK, text: getCreateError(error) });
  }
};

interface WebhookProps {
  guildId: string;
  webhook: APIWebhook;
}

const remove = ({ guildId, webhook }: WebhookProps, showFailure: (error: unknown) => void) => {
  client.integrations.deleteWebhook(guildId, webhook.id).catch(showFailure);
};

export const deleteWebhook = defineConfirm((props: WebhookProps) => ({
  title: intl.formatToPlainString(t.WEBHOOK_DELETE_TITLE, { name: props.webhook.name ?? '' }),
  subtitle: intl.format(t.WEBHOOK_DELETE_BODY, { name: props.webhook.name ?? '' }),
  confirmText: intl.string(t.WEBHOOK_DELETE),
  cancelText: intl.string(t.WEBHOOK_CANCEL),

  onConfirm: () =>
    remove(props, (error) => {
      void showError.open({
        title: t.WEBHOOK_ERROR_DELETING_WEBHOOK,
        text: isRateLimited(error)
          ? t.WEBHOOK_ERROR_DELETING_WEBHOOK_RATE_LIMIT
          : t.WEBHOOK_ERROR_INTERNAL_SERVER_ERROR,
      });
    }),
}));

export const unfollowChannel = defineConfirm((props: WebhookProps) => ({
  title: intl.formatToPlainString(t.INTEGRATIONS_FOLLOWED_CHANNEL_DELETE_TITLE, { name: props.webhook.name ?? '' }),
  subtitle: intl.string(t.INTEGRATIONS_FOLLOWED_CHANNEL_DELETE_BODY),
  confirmText: intl.string(t.INTEGRATIONS_FOLLOWED_CHANNEL_DELETE),

  onConfirm: () =>
    remove(props, () => {
      void showError.open({
        title: t.INTEGRATIONS_FOLLOWED_CHANNEL_ERROR_DELETING,
        text: t.WEBHOOK_ERROR_INTERNAL_SERVER_ERROR,
      });
    }),
}));
