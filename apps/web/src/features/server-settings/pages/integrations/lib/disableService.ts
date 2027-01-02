import { type Guild, type Integration } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IntegrationExpireBehavior } from 'discord-api-types/v10';
import { defineAlert, defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { editCard } from './integrationsView';

interface DisableProps {
  guild: Guild;
  integration: Integration;
}

const confirmDisable = defineConfirm(({ guild, integration }: DisableProps) => ({
  title: intl.string(t.DISABLE_INTEGRATION_TITLE),

  subtitle: intl.string(
    integration.type === 'youtube' ? t.DISABLE_INTEGRATION_YOUTUBE_BODY : t.DISABLE_INTEGRATION_TWITCH_BODY,
  ),

  confirmText: intl.string(
    integration.expire_behavior === IntegrationExpireBehavior.RemoveRole ? t.REMOVE_SYNCED_ROLE : t.KICK_FROM_SERVER,
  ),

  variant: 'critical',

  onConfirm: () => {
    editCard(undefined);
    client.integrations.remove(guild.id, integration.id).catch(() => {});
  },
}));

const cannotDisable = defineAlert(({ type }: Integration) => ({
  isButtonFocused: false,
  title: intl.string(t.DISABLE_INTEGRATION_TITLE),

  subtitle: intl.string(
    type === 'youtube'
      ? t.DISABLE_INTEGRATION_YOUTUBE_BODY_BLOCKED_BY_KICK_PERMISSIONS
      : t.DISABLE_INTEGRATION_TWITCH_BODY_BLOCKED_BY_KICK_PERMISSIONS,
  ),
}));

/** Does to all members what happens when their subscription ends, so the user needs the permission for it. */
export const disableService = (guild: Guild, integration: Integration, canKick: boolean) => {
  if (canKick || integration.expire_behavior !== IntegrationExpireBehavior.Kick) {
    void confirmDisable.open({ guild, integration });
  } else {
    void cannotDisable.open(integration);
  }
};
