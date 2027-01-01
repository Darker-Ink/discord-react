import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import { useEffect } from 'react';
import { useGuideAccess } from '@/features/server-guide/hooks/useGuideAccess';
import { useTasks } from '@/features/server-guide/hooks/useTasks';
import { hasStartedTasks } from '@/features/server-guide/lib/guideAccess';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { RulesRow } from './RulesRow';
import styles from './TaskList.module.css';
import { TaskRow } from './TaskRow';

/** What the server asks new members to do first. */
export const TaskList = ({ guildId }: { guildId: string }) => {
  const { member } = useGuideAccess(guildId);
  const { tasks, isCompleted } = useTasks(guildId);
  const rulesId = useGuild(guildId)?.rules_channel_id;
  const hasStarted = hasStartedTasks(member);

  useEffect(() => {
    if (hasStarted) {
      void client.onboarding.loadCompletedActions(guildId);
    }
  }, [hasStarted, guildId]);

  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className={styles.list}>
      <Heading variant="heading-lg/semibold" color="text-strong">
        {intl.string(t.GET_STARTED)}
      </Heading>

      {tasks.map((task) => (
        <TaskRow key={task.channel_id} task={task} isCompleted={isCompleted(task.channel_id)} />
      ))}

      {rulesId && <RulesRow guildId={guildId} channelId={rulesId} />}
    </div>
  );
};
