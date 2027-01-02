import type { JoinRequestStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, Heading, Text } from 'discord-mana';
import styles from './NoApplications.module.css';

const PENDING = {
  title: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_PENDING_APPLICATIONS_TITLE,
  body: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_PENDING_APPLICATIONS_BODY,
};

const TEXTS = {
  STARTED: PENDING,
  SUBMITTED: PENDING,

  REJECTED: {
    title: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_REJECTED_APPLICATIONS_TITLE,
    body: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_REJECTED_APPLICATIONS_BODY,
  },

  APPROVED: {
    title: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_APPROVED_APPLICATIONS_TITLE,
    body: t.GUILD_SETTINGS_MEMBER_VERIFICATION_EMPTY_APPROVED_APPLICATIONS_BODY,
  },
};

export const NoApplications = ({ status }: { status: JoinRequestStatus }) => (
  <div className={styles.empty}>
    <CheckmarkLargeIcon className={styles.icon} size="md" color="currentColor" />
    <Heading variant="heading-sm/medium">{intl.string(TEXTS[status].title)}</Heading>

    <Text variant="body-sm/medium" color="text-muted">
      {intl.string(TEXTS[status].body)}
    </Text>
  </div>
);
