import type { Guild } from '@discord/core';
import { Button } from 'discord-mana';
import { ChatBlocker } from '@/features/composer/components/ChatBlocker';
import { useJoinSteps } from '@/features/previews/hooks/useJoinSteps';

/** In place of the input for a member who isn't let in yet. */
export const JoinSteps = ({ guild }: { guild: Guild }) => {
  const { isStart, message, note, action, onAction } = useJoinSteps(guild);

  return (
    <ChatBlocker
      message={message}
      subtitle={note}
      action={<Button size="sm" variant={isStart ? 'primary' : 'secondary'} text={action} onClick={onAction} />}
    />
  );
};
