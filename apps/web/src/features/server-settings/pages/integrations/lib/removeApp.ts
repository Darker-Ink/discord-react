import type { Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const showError = defineAlert(() => ({
  title: intl.string(t.INTEGRATIONS_APPLICATION_REMOVE_ERROR_TITLE),
  subtitle: intl.string(t.INTEGRATIONS_APPLICATION_REMOVE_ERROR),
}));

interface RemoveAppProps {
  guildId: string;
  integration: Integration;
}

/** Takes the app, its bot and its webhooks out of the server. */
export const removeApp = defineConfirm(({ guildId, integration }: RemoveAppProps) => {
  const applicationName = integration.application?.name ?? '';

  return {
    title: intl.formatToPlainString(t.INTEGRATIONS_APPLICATION_REMOVE_TITLE, { applicationName }),
    subtitle: intl.format(t.INTEGRATIONS_APPLICATION_REMOVE_BODY, { applicationName }),
    confirmText: intl.string(t.INTEGRATIONS_APPLICATION_REMOVE),
    onConfirm: () => void client.integrations.remove(guildId, integration.id).catch(() => showError.open()),
  };
});
