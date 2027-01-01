import { NewMemberActionType, type Channel, type NewMemberAction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ArrowSmallRightIcon, CircleCheckIcon, Clickable, Text } from 'discord-mana';
import { useEffect, useState, type ReactNode } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { useGuideAccess } from '@/features/server-guide/hooks/useGuideAccess';
import { useTasks } from '@/features/server-guide/hooks/useTasks';
import { useFormattedChannelName } from '@/shared/hooks/useChannelName';
import { useChannel } from '@/shared/hooks/useEntities';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './TaskBar.module.css';
import { TaskPicture } from './TaskPicture';

/** How long a task is still there once it's done, in milliseconds. With sending a message, the mark is shown first. */
const SLIDE_TIME = 350;
const MARK_TIME = 500;

interface BarProps {
  task: NewMemberAction;
  title: ReactNode;
  subtitle: ReactNode;

  /** What's at the end. */
  children?: ReactNode;
}

const Bar = ({ task, title, subtitle, children }: BarProps) => (
  <>
    <TaskPicture task={task} emojiClassName={styles.emoji} iconClassName={styles.icon} />

    <div className={styles.texts}>
      <Text variant="body-md/semibold" color="text-strong">
        {title}
      </Text>

      {subtitle}
    </div>

    {children}
  </>
);

const Place = ({ channel }: { channel: Channel }) => (
  <Text variant="footnote/normal" color="text-default">
    {intl.format(t.IN_CHANNEL, { channelName: useFormattedChannelName(channel) })}
  </Text>
);

const NextTask = ({ task, guildId }: { task: NewMemberAction; guildId: string }) => {
  const channel = useChannel(task.channel_id);

  return (
    <Clickable
      className={clsx(styles.bar, styles.next)}
      onClick={() => navigate(getChannelPath(guildId, task.channel_id))}
    >
      <Bar
        task={task}
        title={intl.format(t.MEMBER_ACTIONS_NEXT_STEP, { step: task.title })}
        subtitle={channel && <Place channel={channel} />}
      >
        <span className={styles.arrow}>
          <ArrowSmallRightIcon size="xs" color="white" />
        </span>
      </Bar>
    </Clickable>
  );
};

interface StepsProps {
  channel: Channel & { guild_id: string };
  className?: string;
}

const Steps = ({ channel, className }: StepsProps) => {
  const { tasks, isCompleted } = useTasks(channel.guild_id);
  const isStill = useReducedMotion();
  const [isOver, setIsOver] = useState(false);

  const task = tasks.find(({ channel_id: id }) => id === channel.id);
  const next = tasks.find(({ channel_id: id }) => id !== channel.id && !isCompleted(id));
  const isDone = isCompleted(channel.id);
  const isChat = task?.action_type === NewMemberActionType.Chat;

  useEffect(() => {
    if (isDone) {
      const timer = setTimeout(() => setIsOver(true), (isStill ? 0 : SLIDE_TIME) + (isChat ? MARK_TIME : 0));

      return () => clearTimeout(timer);
    }
  }, [isDone, isStill, isChat]);

  if (!task) {
    return null;
  }

  if (isOver && next) {
    return (
      <div className={clsx(styles.steps, className)}>
        <NextTask key={next.channel_id} task={next} guildId={channel.guild_id} />
      </div>
    );
  }

  // Looking at the channel is all there was to do, so it's done before this could be read.
  if (!isChat || isOver) {
    return null;
  }

  return (
    <div className={clsx(styles.steps, className)}>
      <div className={clsx(styles.bar, isDone && styles.done)}>
        <Bar
          task={task}
          title={task.title}
          subtitle={
            <Text variant="footnote/normal" color="text-muted">
              {intl.string(t.MEMBER_ACTION_CHAT)}
            </Text>
          }
        >
          {isDone && (
            <CircleCheckIcon
              className={styles.mark}
              size="custom"
              width={20}
              height={20}
              color="currentColor"
              secondaryColor="white"
            />
          )}
        </Bar>
      </div>
    </div>
  );
};

/** In a channel where new members are asked to do something: what it is, and then where to go next. */
export const TaskBar = ({ channel, className }: { channel: Channel; className?: string }) => {
  const { guild_id: guildId = '' } = channel;
  const { member, isNew, canOpen } = useGuideAccess(guildId);

  return guildId && isNew && canOpen && !member?.pending ? (
    <Steps key={channel.id} channel={{ ...channel, guild_id: guildId }} className={className} />
  ) : null;
};
