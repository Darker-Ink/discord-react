import { intl, t } from '@discord/i18n';
import { useState, type ReactNode } from 'react';
import type { APIMessage } from 'discord-mana';
import { guildModals } from '@/features/guilds/modals';
import { ActionRow } from '@/features/users/components/ActionRow';
import { ignoreUser } from '@/features/users/lib/actions';
import { blockUser } from '@/features/users/lib/relationships';
import { findElement, type PlainElement, type ReportNode } from '@/features/users/lib/report/reportMenu';
import { getReportedUser, type ReportSubject } from '@/features/users/lib/report/reportSubject';
import { useIsUnwanted } from '@/shared/hooks/useIsUnwanted';
import { getDisplayName } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './ReportNextSteps.module.css';
import { ReportSection } from './ReportSection';

interface ReportNextStepsProps {
  node: ReportNode;
  subject: ReportSubject;
}

/** What else can be done about it, like blocking the person. */
export const ReportNextSteps = ({ node, subject }: ReportNextStepsProps) => {
  const user = getReportedUser(subject);
  const { isIgnored, isBlocked } = useIsUnwanted(user?.id ?? '');
  const [hasIgnored, setHasIgnored] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);

  // The gateway says it a moment later.
  const isQuiet = isIgnored || isBlocked || hasIgnored;

  const deleteMessage = (message: APIMessage) => {
    setIsDeleted(true);
    void client.messages.delete(message).catch(() => undefined);
  };

  const has = (type: PlainElement['type']) => findElement(node, type) !== undefined;

  const actions: ReactNode[] = [
    user && has('ignore_users') && (
      <ActionRow
        key="ignore"
        title={intl.formatToPlainString(t.IAR_UPSELLS_IGNORE_TITLE, { username: getDisplayName(user) })}
        description={intl.string(t.IAR_UPSELLS_IGNORE_DESCRIPTION)}
        buttonText={intl.string(isQuiet ? t.IAR_UPSELLS_IGNORED_BUTTON : t.IAR_UPSELLS_IGNORE_BUTTON)}
        disabled={isQuiet}
        onClick={async () => setHasIgnored(await ignoreUser(user))}
      />
    ),
    user && has('block_users') && (
      <ActionRow
        key="block"
        title={intl.formatToPlainString(t.IAR_UPSELLS_BLOCK_TITLE, { username: getDisplayName(user) })}
        description={intl.string(t.IAR_UPSELLS_BLOCK_DESCRIPTION)}
        buttonText={intl.string(isBlocked ? t.IAR_UPSELLS_BLOCKED_BUTTON : t.IAR_UPSELLS_BLOCK_BUTTON)}
        variant="critical-primary"
        disabled={isBlocked}
        onClick={() => void blockUser(user)}
      />
    ),
    subject.name === 'message' && subject.canDelete && has('delete_message') && (
      <ActionRow
        key="delete"
        title={intl.string(t.IAR_UPSELLS_DELETE_MESSAGE_TITLE)}
        description={intl.string(t.IAR_UPSELLS_DELETE_MESSAGE_DESCRIPTION)}
        buttonText={intl.string(isDeleted ? t.IAR_UPSELLS_DELETED_MESSAGE_BUTTON : t.IAR_UPSELLS_DELETE_MESSAGE_BUTTON)}
        variant="critical-primary"
        disabled={isDeleted}
        onClick={() => deleteMessage(subject.message)}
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
    <ReportSection title={intl.string(t.MOBILE_REPORTS_BLOCK_ELEMENT_HEADER)} titleVariant="body-sm/semibold">
      <div className={styles.actions}>{actions}</div>
    </ReportSection>
  );
};
