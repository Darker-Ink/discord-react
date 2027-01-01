import type { TypingStyle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { PlusLargeIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { TypingPreview } from '@/features/typing-indicator/components/TypingPreview';
import styles from './InputPreview.module.css';

interface InputPreviewProps {
  style: TypingStyle;
  name: string;

  /** Buttons at the end of the input. */
  children: ReactNode;
}

/** The input of a chat with the user, where they're typing. */
export const InputPreview = ({ style, name, children }: InputPreviewProps) => (
  <div className={styles.preview}>
    <div className={styles.chat}>
      <div className={styles.typing}>
        <TypingPreview style={style} name={name} size="small" />
      </div>

      <div className={styles.input}>
        <div className={styles.placeholder} inert>
          <PlusLargeIcon size="refresh_sm" color="currentColor" />

          <Text variant="body-md/normal" color="text-muted" lineClamp={1}>
            {intl.formatToPlainString(t.DM_TEXTAREA_PLACEHOLDER, { channel: `@${name}` })}
          </Text>
        </div>

        <div className={styles.actions}>{children}</div>
      </div>
    </div>
  </div>
);
