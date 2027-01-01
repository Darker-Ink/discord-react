import { isNewer, type Channel, type Message, type UnreadEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { formatDate, MessageActionsContext, MessageDivider, Spinner, TextButton } from 'discord-mana';
import { Fragment } from 'react';
import { jump } from '@/features/inbox/lib/jump';
import { startsGroup, useRequestMembers } from '@/features/messages';
import { useNavigation } from '@/shared/hooks/useNavigation';
import styles from './UnreadMessages.module.css';
import { UnreadMessage } from './UnreadMessage';

const MAX_SHOWN = 25;

interface UnreadMessagesProps {
  entry: UnreadEntry;
  channel: Channel;
}

const getDay = ({ timestamp }: Message) => formatDate(new Date(timestamp), 'LL');

/** The oldest new messages. The rest is in the channel. */
export const UnreadMessages = ({ entry, channel }: UnreadMessagesProps) => {
  const messages = entry.messages.slice(0, MAX_SHOWN);
  const last = messages.at(-1);
  const today = formatDate(new Date(), 'LL');
  const hasDays = messages.some((message, index) => index === 0 && getDay(message) !== today);
  const actions = useNavigation(channel.id, (messageId) => jump(channel.id, {}, messageId));

  useRequestMembers(channel.guild_id ?? null, entry.messages);

  if (!last) {
    return (
      <div className={styles.messages}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className={styles.messages}>
      <MessageActionsContext.Provider value={actions}>
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const isNewDay = hasDays && (!previous || getDay(previous) !== getDay(message));

          return (
            <Fragment key={message.id}>
              {isNewDay && <MessageDivider className={styles.day}>{getDay(message)}</MessageDivider>}

              <UnreadMessage
                message={message}
                isGroupStart={!previous || startsGroup(previous, message, Boolean(channel.linked_lobby))}
              />
            </Fragment>
          );
        })}
      </MessageActionsContext.Provider>

      {isNewer(entry.latestId, last.id) && (
        <div className={styles.more}>
          <TextButton
            variant="primary"
            text={`${intl.string(t.UNREADS_VIEW_CHANNEL)} ›`}
            onClick={(event) => jump(channel.id, event, last.id)}
          />
        </div>
      )}
    </div>
  );
};
