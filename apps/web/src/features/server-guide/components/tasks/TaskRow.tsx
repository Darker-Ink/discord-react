import { Permissions, type Channel, type NewMemberAction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Card, CircleCheckIcon, Clickable, Text } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getGuideIconURL } from '@/shared/lib/cdn';
import { getChannelPath } from '@/shared/lib/routes';
import { TaskPicture } from './TaskPicture';
import styles from './TaskRow.module.css';

interface TaskRowProps {
  task: NewMemberAction;
  isCompleted: boolean;
}

const Row = ({ task, channel, isCompleted }: TaskRowProps & { channel: Channel }) => {
  const name = useFormattedChannelName(channel);

  const label = intl.formatToPlainString(t.ONBOARDING_ACTION_LABEL, {
    title: `${task.title}, ${name}`,
    status: intl.string(isCompleted ? t.ONBOARDING_ACTION_COMPLETED : t.ONBOARDING_ACTION_NOT_COMPLETED),
  });

  return (
    <Clickable aria-label={label} onClick={() => navigate(getChannelPath(channel.guild_id, channel.id))}>
      <Card className={styles.task}>
        {task.icon ? (
          <img
            className={styles.image}
            src={getGuideIconURL('new-member-actions', channel.id, task.icon)}
            width={32}
            height={32}
            alt=""
          />
        ) : (
          <TaskPicture task={task} emojiClassName={styles.emoji} iconClassName={styles.icon} />
        )}

        <div className={styles.texts}>
          <Text variant="body-md/semibold" color="text-strong">
            {task.title}
          </Text>

          <Text variant="body-xs/normal" color="text-muted">
            {name}
          </Text>
        </div>

        {isCompleted ? (
          <CircleCheckIcon className={styles.completed} size="md" color="currentColor" secondaryColor="#fff" />
        ) : (
          <div className={styles.circle} />
        )}
      </Card>
    </Clickable>
  );
};

/** Something for new members to do in a channel. */
export const TaskRow = (props: TaskRowProps) => {
  const channel = useChannel(props.task.channel_id);
  const canView = usePermissions(props.task.channel_id).can(Permissions.ViewChannel);

  return channel && canView ? <Row {...props} channel={channel} /> : null;
};
