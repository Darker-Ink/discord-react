import { MaxCount, type Guild, type NewMemberAction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { BookCheckIcon, Text } from 'discord-mana';
import { canHaveTask } from '@/features/channels/lib/newMemberTasks';
import { TaskPicture } from '@/features/server-guide';
import { useGuideDraft } from '@/features/server-settings/pages/onboarding/hooks/useGuideDraft';
import { useIsEmojiMissing } from '@/features/server-settings/pages/onboarding/hooks/useIsEmojiMissing';
import { getPictureURL, openTask } from '@/features/server-settings/pages/onboarding/lib/guideActions';
import { guideDraft } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { useSortable, type Sortable } from '@/shared/components/Sortable';
import { useChannel } from '@/shared/hooks/useEntities';
import { AddGuideRow } from './AddGuideRow';
import { GuideRow } from './GuideRow';
import styles from './TaskEditor.module.css';

interface TaskProps {
  guild: Guild;
  task: NewMemberAction;
  sortable: Sortable;
  index: number;
}

const Task = ({ guild, task, sortable, index }: TaskProps) => {
  const channel = useChannel(task.channel_id);
  const isEmojiMissing = useIsEmojiMissing(task.emoji);
  const picture = getPictureURL('new-member-actions', task);

  if (!channel) {
    return null;
  }

  const channelName = channel.name ?? '';

  const getError = () => {
    if (!canHaveTask(channel, guild.id, guild.roles[guild.id]?.permissions ?? '0')) {
      return intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_INVALID_ACTION_CHANNEL);
    }

    return isEmojiMissing
      ? intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_INVALID_ACTION_CHANNEL_EMOJI)
      : undefined;
  };

  return (
    <GuideRow
      sortable={sortable}
      index={index}
      name={task.title}
      editLabel={intl.formatToPlainString(t.GUILD_SETTINGS_ONBOARDING_EDIT_TASK_FOR_CHANNEL, { channelName })}
      error={getError()}
      onEdit={() => openTask(guild, task)}
    >
      {picture ? (
        <img className={styles.image} src={picture} width={48} height={48} alt="" aria-hidden />
      ) : (
        <div className={styles.circle}>
          <TaskPicture
            task={isEmojiMissing ? { ...task, emoji: null } : task}
            emojiClassName={styles.emoji}
            iconClassName={styles.channelIcon}
          />
        </div>
      )}

      <div className={styles.texts}>
        <Text variant="body-md/semibold" color="text-strong">
          {task.title}
        </Text>

        <Text variant="body-xs/medium" color="text-default">
          {intl.format(t.NEW_MEMBER_ACTION_CHANNEL, { channelName })}
        </Text>
      </div>
    </GuideRow>
  );
};

/** What new members are asked to do first. Reading the rules is always the last one. */
export const TaskEditor = ({ guild }: { guild: Guild }) => {
  const { new_member_actions: tasks } = useGuideDraft(guild.id);

  const sortable = useSortable({
    count: tasks.length,

    onMove: (from, to) => {
      guideDraft.change({ new_member_actions: tasks.toSpliced(from, 1).toSpliced(to, 0, tasks[from]!) });
    },
  });

  return (
    <div className={styles.tasks}>
      {tasks.map((task, index) => (
        <Task key={task.channel_id} guild={guild} task={task} sortable={sortable} index={index} />
      ))}

      <div className={styles.rules}>
        <div className={clsx(styles.circle, styles.rulesIcon)}>
          <BookCheckIcon size="custom" width={22} height={20} color="currentColor" />
        </div>

        <div className={styles.texts}>
          <Text variant="body-md/semibold" color="text-strong">
            {intl.string(t.GUILD_SETTINGS_ONBOARDING_RULES_ACTION)}
          </Text>
        </div>
      </div>

      {tasks.length < MaxCount.NewMemberTasks && (
        <AddGuideRow label={t.GUILD_SETTINGS_ONBOARDING_ADD_A_TASK} onClick={() => openTask(guild)} />
      )}
    </div>
  );
};
