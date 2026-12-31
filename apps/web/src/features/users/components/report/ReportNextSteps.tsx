import type { ReactNode } from 'react';
import { Heading, Stack } from 'discord-mana';
import { guildModals } from '@/features/guilds/modals';
import { ActionRow } from '@/features/users/components/ActionRow';
import { blockUser, ignoreUser } from '@/features/users/lib/actions';
import { findElement, type PlainElement, type ReportNode } from '@/features/users/lib/report/reportMenu';
import { getReportedUser, type ReportSubject } from '@/features/users/lib/report/reportSubject';
import { deleteReportedMessage } from '@/features/users/lib/report/reportActions';
import { getDisplayName } from '@/shared/lib/userNames';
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
        title={`Ignore ${getDisplayName(user)}`}
        description="Get space without letting them know"
        buttonText="Ignore"
        doneText="Ignored"
        onRun={() => ignoreUser(user)}
      />
    ),
    user && has('block_users') && (
      <OneTimeAction
        key="block"
        title={`Block ${getDisplayName(user)}`}
        description="Stop seeing their messages"
        buttonText="Block"
        doneText="Blocked"
        variant="critical-primary"
        onRun={() => blockUser(user)}
      />
    ),
    subject.name === 'message' && subject.canDelete && has('delete_message') && (
      <OneTimeAction
        key="delete"
        title="Delete message"
        description="Prevents others from seeing this message"
        buttonText="Delete"
        doneText="Deleted"
        variant="critical-primary"
        onRun={() => deleteReportedMessage(subject.message.channel_id, subject.message.id)}
      />
    ),
    (subject.name === 'guild' || subject.name === 'voice_call') && has('leave_guild') && (
      <ActionRow
        key="leave"
        title="Leave the server"
        description={`Leaves ${subject.guild.name}`}
        buttonText="Leave"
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
        More you can do
      </Heading>

      <div className={styles.actions}>{actions}</div>
    </Stack>
  );
};
