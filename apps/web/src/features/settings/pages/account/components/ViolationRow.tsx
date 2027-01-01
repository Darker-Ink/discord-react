import { DAY, getSnowflakeTime, GuildMemberType, type Classification } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Heading, Text } from 'discord-mana';
import { useState, type ReactNode } from 'react';
import { timeAgo } from '@/shared/lib/timeAgo';
import { violationDetails } from '@/features/settings/pages/account/lib/violationModals';
import styles from './ViolationRow.module.css';

const showRule = (rule: ReactNode) => (
  <Text key="rule" tag="span" variant="heading-lg/semibold">
    {rule}
  </Text>
);

const getSummary = ({ description, guild_metadata: guild }: Classification) => {
  if (!guild) {
    return intl.format(t.SAFETY_HUB_VIOLATIONS_CONTAINER_DESCRIPTION, { description, descriptionHook: showRule });
  }

  if (guild.member_type === GuildMemberType.Owner) {
    return intl.format(t.SAFETY_HUB_VIOLATIONS_CONTAINER_DESCRIPTION_GUILD, {
      guildName: guild.name,
      description,
      descriptionHook: showRule,
    });
  }

  return intl.format(t.SAFETY_HUB_CLASSIFICATION_DETAIL_HEADER_GUILD_PRESENCE, {
    guildName: guild.name,
    classification_type: description,
    classificationHook: showRule,
  });
};

interface ViolationRowProps {
  violation: Classification;
}

export const ViolationRow = ({ violation }: ViolationRowProps) => {
  const time = getSnowflakeTime(violation.id);
  const [isNew] = useState(() => Math.abs(time - Date.now()) < DAY);

  return (
    <Clickable
      className={clsx(styles.violation, isNew && styles.new)}
      onClick={() => void violationDetails.open({ violationId: violation.id })}
    >
      <Text className={styles.time} variant={isNew ? 'body-xs/semibold' : 'body-xs/normal'}>
        {isNew ? intl.string(t.SAFETY_HUB_VIOLATIONS_CONTAINER_NEW) : timeAgo(time)}
      </Text>

      <Heading variant="heading-lg/medium">{getSummary(violation)}</Heading>
    </Clickable>
  );
};
