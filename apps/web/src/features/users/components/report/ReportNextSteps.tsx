import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { Heading, Stack } from 'discord-mana';
import { guildModals } from '@/features/guilds/modals';
import { ActionRow } from '@/features/users/components/ActionRow';
import { ignoreUser } from '@/features/users/lib/actions';
import { blockUser } from '@/features/users/lib/relationships';
import { findElement, type PlainElement, type ReportNode } from '@/features/users/lib/report/reportMenu';
import { getReportedUser, type ReportSubject } from '@/features/users/lib/report/reportSubject';
import { getDisplayName } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { OneTimeAction } from './OneTimeAction';
import styles from './ReportNextSteps.module.css';

interface ReportNextStepsProps {
  node: ReportNode;
  subject: ReportSubject;
}

/** What else can be done about it, like blocking the person. */
export const ReportNextSteps = ({ node, subject }: ReportNextStepsProps) => {
  const user = getReportedUser(subject);
  const has = (type: PlainElement['type']) => findElement(node, type) !== undefined;

  const actions: ReactNode[] = [
    user && has('ignore_users') && (
      <OneTimeAction
        key="ignore"
        title={intl.formatToPlainString(t.IAR_UPSELLS_IGNORE_TITLE, { username: getDisplayName(user) })}
        description={intl.string(t.IAR_UPSELLS_IGNORE_DESCRIPTION)}
        buttonText={intl.string(t.IAR_UPSELLS_IGNORE_BUTTON)}
        doneText={intl.string(t.IAR_UPSELLS_IGNORED_BUTTON)}
        onRun={() => ignoreUser(user)}
      />
    ),
    user && has('block_users') && (
      <OneTimeAction
        key="block"
        title={intl.formatToPlainString(t.IAR_UPSELLS_BLOCK_TITLE, { username: getDisplayName(user) })}
        description={intl.string(t.IAR_UPSELLS_BLOCK_DESCRIPTION)}
        buttonText={intl.string(t.IAR_UPSELLS_BLOCK_BUTTON)}
        doneText={intl.string(t.IAR_UPSELLS_BLOCKED_BUTTON)}
        variant="critical-primary"
        onRun={() => blockUser(user)}
      />
    ),
    subject.name === 'message' && subject.canDelete && has('delete_message') && (
      <OneTimeAction
        key="delete"
        title={intl.string(t.IAR_UPSELLS_DELETE_MESSAGE_TITLE)}
        description={intl.string(t.IAR_UPSELLS_DELETE_MESSAGE_DESCRIPTION)}
        buttonText={intl.string(t.IAR_UPSELLS_DELETE_MESSAGE_BUTTON)}
        doneText={intl.string(t.IAR_UPSELLS_DELETED_MESSAGE_BUTTON)}
        variant="critical-primary"
        onRun={() => client.messages.delete(subject.message)}
      />
    ),
    (subject.name === 'guild' || subject.name === 'voice_call') && has('leave_guild') && (
      <ActionRow
        key="leave"
        title={intl.string(t.IAR_UPSELLS_LEAVE_SERVER_TITLE)}
        description={intl.formatToPlainString(t.IAR_UPSELLS_LEAVE_SERVER_DESCRIPTION, {
          guildName: subject.guild.name,
        })}
        buttonText={intl.string(t.IAR_UPSELLS_LEAVE_SERVER_BUTTON)}
        variant="critical-primary"
        onClick={() => void guildModals.leaveGuild.open({ guild: subject.guild })}
      />
    ),
  ].filter(Boolean);

  if (actions.length === 0) {
    return null;
  }

  return (
    <Stack gap={8}>
      <Heading variant="body-sm/semibold" color="text-default">
        {intl.string(t.MOBILE_REPORTS_BLOCK_ELEMENT_HEADER)}
      </Heading>

      <div className={styles.actions}>{actions}</div>
    </Stack>
  );
};
