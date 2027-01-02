import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { getTimeoutDurations } from '@/features/moderation/lib/timeoutDurations';
import { describeNameKind } from '@/features/messages/lib/describeNameAlert';
import type { AutomodAlertInfo } from '@/features/messages/lib/readAutomodAlert';
import { DotList } from './DotList';
import styles from './AlertDetails.module.css';

/** Which rule it was, and what it found. */
export const AlertDetails = ({ alert }: { alert: AutomodAlertInfo }) => {
  const { keyword, ruleName, timeoutDuration, nameKind } = alert;
  const duration = getTimeoutDurations().find(({ value }) => value === timeoutDuration)?.label;

  return (
    <Text tag="div" variant="body-xs/medium" color="text-muted" className={styles.details}>
      <DotList gap={8}>
        {keyword && intl.format(t.GUILD_AUTOMOD_POST_TO_CHANNEL_KEYWORD, { keyword })}
        {ruleName && intl.format(t.GUILD_AUTOMOD_POST_TO_CHANNEL_RULE_NAME, { ruleName })}
        {duration && intl.format(t.GUILD_AUTOMOD_POST_TO_CHANNEL_TIMEOUT_DURATION, { duration })}
        {nameKind && intl.format(t.GUILD_AUTOMOD_POST_TO_CHANNEL_REASON, { reason: describeNameKind(nameKind) })}
      </DotList>
    </Text>
  );
};
