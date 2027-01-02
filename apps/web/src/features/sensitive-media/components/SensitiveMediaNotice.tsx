import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CircleInformationIcon, Clickable, Text } from 'discord-mana';
import { openWhyMediaIsHidden } from '@/features/sensitive-media/lib/openWhyMediaIsHidden';
import styles from './SensitiveMediaNotice.module.css';

/** Under pictures that are blurred. */
export const SensitiveMediaNotice = ({ message }: { message: Message }) => (
  <Clickable className={styles.notice} onClick={() => openWhyMediaIsHidden(message)}>
    <CircleInformationIcon size="xs" color="currentColor" />

    <Text variant="body-xs/normal" className={styles.text}>
      {intl.string(t.OBSCURED_CONTENT_LEARN_MORE_MESSAGE_LABEL)}
    </Text>
  </Clickable>
);
