import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Markdown, Text } from 'discord-mana';
import { describeNameAlert } from '@/features/messages/lib/describeNameAlert';
import type { AutomodAlertInfo } from '@/features/messages/lib/readAutomodAlert';
import { useChannel } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import styles from './AlertTitle.module.css';

interface AlertTitleProps {
  alert: AutomodAlertInfo;
  message: Message;
}

const getMessageTitle = ({ isBlocked, appName, voiceStatusOutcome }: AutomodAlertInfo) => {
  if (voiceStatusOutcome) {
    return voiceStatusOutcome === 'blocked'
      ? t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_BLOCKED_VOICE_CHANNEL_STATUS_HOOK
      : t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_FLAGGED_VOICE_CHANNEL_STATUS_HOOK;
  }

  if (appName) {
    return isBlocked
      ? t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_APP_BLOCKED_HOOK
      : t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_APP_FLAGGED_HOOK;
  }

  return isBlocked
    ? t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_BLOCKED_HOOK
    : t.GUILD_AUTOMOD_POST_TO_CHANNEL_HEADER_ACTION_FLAGGED_HOOK;
};

/** What AutoMod did, and in which channel. */
export const AlertTitle = ({ alert, message }: AlertTitleProps) => {
  const channel = useChannel(alert.channelId);

  const renderChannel = (_: unknown, key: string) => (
    <span key={key} className={styles.channel}>
      <Markdown content={`<#${alert.channelId}>`} context={{ channelId: message.channel_id }} inline />
    </span>
  );

  const title =
    describeNameAlert(alert) ??
    intl.format(getMessageTitle(alert), {
      channelName: channel?.name ?? '',
      channelHook: renderChannel,
      applicationName: alert.appName ?? '',
      integrationOwnerHook: (_: unknown, key: string) => <strong key={key}>{getDisplayName(message.author)}</strong>,
    });

  return (
    <Text tag="span" variant="body-md/normal" color="text-strong" className={styles.title}>
      {title}
    </Text>
  );
};
