import { intl, t } from '@discord/i18n';
import { Message, renderMessageMarkdown, type APIMessage } from 'discord-mana';
import { Fragment, type ReactNode } from 'react';
import { getArtworkURL } from '@/shared/lib/cdn';
import styles from './DemoMessages.module.css';

const WUMPUS_AVATAR = getArtworkURL('2532e8cd0600ccfbc61ff81c21959bde90a6645d0e71644a92f6cde5bfc48439', 'png');

const RESOLVERS = { getAvatarURL: () => WUMPUS_AVATAR };

const createMessage = (id: string, content: string) =>
  ({
    id,
    channel_id: '1338',
    type: 0,
    author: { id: '313338', username: intl.string(t.WUMPUS), discriminator: '0000', avatar: null },
    content,
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
  }) as unknown as APIMessage;

interface DemoMessagesProps {
  /** Right after the first message. */
  children: ReactNode;
}

/** Three messages from Wumpus. */
export const DemoMessages = ({ children }: DemoMessagesProps) => {
  const texts = [t.FOR_LATER_INTRO_DEMO_MESSAGE_1, t.FOR_LATER_INTRO_DEMO_MESSAGE_2, t.FOR_LATER_INTRO_DEMO_MESSAGE_3];

  return (
    <div className={styles.messages}>
      {texts.map((text, index) => (
        <Fragment key={index}>
          <Message
            message={createMessage(String(index + 1), intl.string(text))}
            resolvers={RESOLVERS}
            renderMarkdown={renderMessageMarkdown}
            isGroupStart={index === 0}
          />

          {index === 0 && children}
        </Fragment>
      ))}
    </div>
  );
};
