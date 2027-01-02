import { getSnowflakeTime, type GuildJoinRequest } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, ChatIcon, HourglassIcon, Text } from 'discord-mana';
import { useApplicationActions } from '@/features/members/hooks/useApplicationActions';
import { isAnswered } from '@/features/members/lib/applications';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ApplicationState.module.css';
import { StatusIcon } from './StatusIcon';

const InterviewButton = ({ request }: { request: GuildJoinRequest }) => {
  const { interview, isBusy } = useApplicationActions(request);
  const channelId = request.interview_channel_id;
  const hasChannel = useClientStore('channels', ({ channels }) => Boolean(channelId && channels[channelId]));
  const isOver = isAnswered(request.application_status);

  return (
    (!isOver || hasChannel) && (
      <div className={styles.button}>
        <Button
          fullWidth
          variant="secondary"
          size="sm"
          icon={ChatIcon}
          text={intl.string(isOver ? t.MEMBER_SAFETY_OPEN_INTERVIEW : t.MEMBER_SAFETY_JOIN_INTERVIEW)}
          onClick={interview}
          disabled={isBusy}
        />
      </div>
    )
  );
};

/** Who answered, when and why. */
const Answer = ({ request }: { request: GuildJoinRequest }) => {
  const { actioned_by_user: moderator, actioned_at: answeredAt, rejection_reason: reason } = request;

  const renderText = (text: string) => (
    <Text variant="body-sm/normal" color="text-muted">
      {text}
    </Text>
  );

  return (
    <>
      {moderator && answeredAt && (
        <div className={styles.answer}>
          {renderText(
            intl.formatToPlainString(t.GUILD_SETTINGS_MEMBER_VERIFICATION_ACTIONED_BY_USER, {
              username: moderator.global_name ?? moderator.username ?? '',
            }),
          )}

          <div className={styles.dot} />
          {renderText(intl.data.formatDate(getSnowflakeTime(answeredAt), { dateStyle: 'long' }))}
        </div>
      )}

      {request.application_status === 'REJECTED' &&
        reason &&
        renderText(intl.formatToPlainString(t.GUILD_JOIN_REQUEST_REJECTION_REASON_LABEL, { rejectionReason: reason }))}
    </>
  );
};

/** Whether the application was answered, or that there's an interview. */
export const ApplicationState = ({ request }: { request: GuildJoinRequest }) => {
  const { application_status: status, interview_channel_id: channelId } = request;
  const isOver = isAnswered(status);

  if (!isOver && !channelId) {
    return null;
  }

  const title = isOver
    ? status === 'APPROVED'
      ? t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPROVED
      : t.GUILD_SETTINGS_MEMBER_VERIFICATION_REJECTED
    : t.MEMBER_SAFETY_INTERVIEW_IN_PROGRESS;

  return (
    <div className={styles.state}>
      {isOver ? <StatusIcon status={status} size="lg" /> : <HourglassIcon size="lg" color="var(--status-warning)" />}

      <div className={styles.info}>
        <Text variant="body-md/medium" color="text-strong">
          {intl.string(title)}
        </Text>

        {isOver && <Answer request={request} />}
      </div>

      <InterviewButton request={request} />
    </div>
  );
};
