import { intl, t } from '@discord/i18n';
import { ChevronSmallRightIcon, Clickable, Heading, Text } from 'discord-mana';
import { useTasks } from '@/features/server-guide/hooks/useTasks';
import { openServerGuide } from '@/features/server-guide/lib/guidePage';
import { GreenProgress } from './GreenProgress';
import styles from './TaskProgress.module.css';

/** So the bar isn't empty at the start. */
const EXTRA_PERCENT = 3;

interface TaskProgressProps {
  guildId: string;
  height: number;
}

/** Above the channels: how much of what new members are asked to do is done. */
export const TaskProgress = ({ guildId, height }: TaskProgressProps) => {
  const { tasks, completedCount } = useTasks(guildId);

  return (
    <li style={{ height }}>
      <Clickable
        className={styles.progress}
        focusProps={{ offset: { right: 4 } }}
        onClick={() => openServerGuide(guildId)}
      >
        <div className={styles.texts}>
          <Heading variant="heading-xs/semibold">
            {intl.string(t.GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_GET_STARTED)}
          </Heading>

          <div className={styles.count}>
            <Text variant="body-xs/medium" color="text-muted">
              {intl.format(t.GUILD_ONBOARDING_NEW_MEMBER_PROGRESS_BAR_COUNTER, {
                completed: String(completedCount),
                total: String(tasks.length),

                numberHook: (number, key) => (
                  <Text key={key} tag="span" variant="body-xs/semibold" color="text-default">
                    {number}
                  </Text>
                ),
              })}
            </Text>

            <ChevronSmallRightIcon size="custom" width={16} height={16} color="var(--text-default)" />
          </div>
        </div>

        <GreenProgress
          className={styles.bar}
          percent={Math.min((completedCount / tasks.length) * 100 + EXTRA_PERCENT, 100)}
        />
      </Clickable>

      <div className={styles.line} />
    </li>
  );
};
