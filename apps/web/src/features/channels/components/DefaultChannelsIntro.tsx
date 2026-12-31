import type { ReactNode } from 'react';
import { Emoji, Modal, Text, type ModalRenderProps } from 'discord-mana';
import styles from './DefaultChannelsIntro.module.css';

const Highlight = ({ children }: { children: ReactNode }) => (
  <Text tag="span" variant="body-md/medium" color="text-strong">
    {children}
  </Text>
);

const POINTS = [
  {
    emoji: '👀',
    text: (
      <>
        Default Channels need <Highlight>View Channel permission for @everyone.</Highlight> Members can't be opted into
        channels they don't have access to.
      </>
    ),
  },
  {
    emoji: '🤩',
    text: (
      <>
        Letting your members view top channels will <Highlight>help them understand your community.</Highlight>
      </>
    ),
  },
  {
    emoji: '📚',
    text: (
      <>
        Don't worry, new members still need to <Highlight>agree to the rules</Highlight> before chatting in your server.
      </>
    ),
  },
];

interface DefaultChannelsIntroProps extends ModalRenderProps {
  onContinue: () => void;
}

export const DefaultChannelsIntro = ({ onContinue, onClose, ...props }: DefaultChannelsIntroProps) => (
  <Modal
    {...props}
    onClose={onClose}
    title="Allow @everyone"
    actions={[
      { text: 'Cancel', variant: 'secondary', onClick: onClose },
      { text: 'Review Permissions', variant: 'primary', onClick: onContinue },
    ]}
  >
    <ul className={styles.list}>
      {POINTS.map(({ emoji, text }) => (
        <li key={emoji} className={styles.item}>
          <div className={styles.icon}>
            <Emoji className={styles.emoji} emojiName={emoji} alt="" />
          </div>

          <Text variant="body-md/normal" color="text-muted">
            {text}
          </Text>
        </li>
      ))}
    </ul>
  </Modal>
);
