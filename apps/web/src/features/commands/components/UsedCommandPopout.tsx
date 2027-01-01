import type { UsedCommand } from '@discord/core';
import { ApplicationCommandType, Spinner, type UsedCommandPopoutTarget } from 'discord-mana';
import { useEffect, useRef, type ClipboardEvent } from 'react';
import { USED_COMMAND_FORMAT } from '@/features/commands/lib/recallCommand';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { UsedOptions } from './UsedOptions';
import { UsedText } from './UsedText';
import styles from './UsedCommandPopout.module.css';

/** Without the command itself there are no names in the user's language. */
const isComplete = (command: UsedCommand | undefined) => {
  return command && (command.type !== ApplicationCommandType.CHAT || command.application_command);
};

/** The command that an app's message is the answer to, with everything that was filled in. */
export const UsedCommandPopout = ({ messageId, channelId, updatePosition }: UsedCommandPopoutTarget) => {
  const textRef = useRef<HTMLDivElement>(null);
  const channel = useChannel(channelId);

  const command = useClientStore('messages', ({ histories }) => {
    return histories[channelId]?.messages.find(({ id }) => id === messageId)?.usedCommand;
  });

  const isMissing = !isComplete(command);

  useEffect(() => {
    if (isMissing) {
      // Discord says nothing when this fails.
      void client.interactions.loadUsedCommand({ id: messageId, channel_id: channelId }).catch(() => {});
    }
  }, [isMissing, messageId, channelId]);

  useEffect(() => updatePosition(), [command, updatePosition]);

  /** When all of it is copied, it can be pasted as a command. */
  const onCopy = (event: ClipboardEvent) => {
    const selected = window.getSelection()?.toString() ?? '';

    if (command && selected.startsWith('/') && selected.endsWith('\n')) {
      event.preventDefault();
      event.clipboardData.setData(USED_COMMAND_FORMAT, JSON.stringify(command));
      event.clipboardData.setData('text/plain', textRef.current?.textContent?.trim() ?? '');
    }
  };

  return (
    <div className={styles.container} onCopy={onCopy}>
      <div ref={textRef} className={styles.popout}>
        {command && channel ? (
          <>
            <UsedText>/{command.application_command?.name_localized ?? command.name}</UsedText>
            <UsedOptions values={command.options} options={command.application_command?.options} channel={channel} />
          </>
        ) : (
          <Spinner type={Spinner.Type.SPINNING_CIRCLE} className={styles.spinner} />
        )}
      </div>

      <div className={styles.pointer} />
    </div>
  );
};
