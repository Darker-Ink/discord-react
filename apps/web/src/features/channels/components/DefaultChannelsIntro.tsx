import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { Emoji, Modal, Text, type ModalRenderProps } from 'discord-mana';
import styles from './DefaultChannelsIntro.module.css';

const highlight = (text: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-md/medium" color="text-strong">
    {text}
  </Text>
);

const POINTS = [
  { emoji: '👀', text: t.GUILD_SETTINGS_DEPRIVATE_EXPLAINER_1 },
  { emoji: '🤩', text: t.GUILD_SETTINGS_DEPRIVATE_EXPLAINER_2 },
  { emoji: '📚', text: t.GUILD_SETTINGS_DEPRIVATE_EXPLAINER_3 },
];

interface DefaultChannelsIntroProps extends ModalRenderProps {
  onContinue: () => void;
}

export const DefaultChannelsIntro = ({ onContinue, onClose, ...props }: DefaultChannelsIntroProps) => (
  <Modal
    {...props}
    onClose={onClose}
    title={intl.string(t.GUILD_SETTINGS_DEPRIVATE_MODAL_HEADER)}
    actions={[
      { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
      { text: intl.string(t.GUILD_SETTINGS_REVIEW_PERMISSIONS), variant: 'primary', onClick: onContinue },
    ]}
  >
    <ul className={styles.list}>
      {POINTS.map(({ emoji, text }) => (
        <li key={emoji} className={styles.item}>
          <div className={styles.icon}>
            <Emoji className={styles.emoji} emojiName={emoji} alt="" />
          </div>

          <Text variant="body-md/normal" color="text-muted">
            {intl.format(text, { emphasisHook: highlight })}
          </Text>
        </li>
      ))}
    </ul>
  </Modal>
);
