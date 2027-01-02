import { MessageType, type Message } from '@discord/core';
import { AutoModMessage, Markdown, Message as MessageView, Text, type RenderMessageMarkdown } from 'discord-mana';
import clsx from 'clsx';
import { useCallback, useMemo, type MouseEvent } from 'react';
import { useLocation } from 'wouter';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { useShownMessage } from '@/features/messages/hooks/useShownMessage';
import { readAutomodAlert } from '@/features/messages/lib/readAutomodAlert';
import { AlertDetails } from './AlertDetails';
import { AlertFooter } from './AlertFooter';
import { AlertTitle } from './AlertTitle';
import { getNearestPath } from '@/shared/lib/routes';
import styles from './AutomodAlert.module.css';

/** What AutoMod tells the moderators about a message that it found, with that message in it. */
export const AutomodAlert = ({ message }: { message: Message }) => {
  const { guildId } = useMessageContext();
  const [, navigate] = useLocation();

  const alert = useMemo(() => readAutomodAlert(message), [message]);
  const { content, channelId, messageId, matchedContent, reason } = alert;

  const found = useMemo(
    (): Message => ({ ...message, type: MessageType.Default, content, embeds: [], channel_id: channelId ?? '' }),
    [message, content, channelId],
  );

  const shown = useShownMessage(found, guildId);

  const renderMarkdown: RenderMessageMarkdown = useCallback(
    (text) => (
      <Markdown
        content={text}
        preset="autoModerationMessage"
        context={{ messageId: message.id, channelId: message.channel_id, highlightWord: matchedContent }}
      />
    ),
    [message.id, message.channel_id, matchedContent],
  );

  const canOpen = messageId !== undefined && channelId !== undefined;

  const handleClick = (event: MouseEvent) => {
    if (canOpen) {
      event.preventDefault();
      event.stopPropagation();
      navigate(getNearestPath(guildId, channelId, messageId));
    }
  };

  return (
    <AutoModMessage message={message} action={<AlertTitle alert={alert} message={message} />}>
      <div className={clsx(styles.card, canOpen && styles.clickable)} onClick={handleClick}>
        <MessageView message={shown} className={styles.message} renderMarkdown={renderMarkdown} hideTimestamp />
        <AlertDetails alert={alert} />

        {reason && (
          <Text tag="div" variant="body-xs/medium" color="text-default" className={styles.reason}>
            {reason}
          </Text>
        )}
      </div>

      <AlertFooter alert={alert} message={message} />
    </AutoModMessage>
  );
};
