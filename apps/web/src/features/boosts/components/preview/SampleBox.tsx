import { Text } from 'discord-mana';
import clsx from 'clsx';
import type { CSSProperties, ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import styles from './SampleBox.module.css';

interface SampleBoxProps {
  avatar: string;
  name: string;
  nameStyle?: CSSProperties;
  nameClassName?: string;

  /** Next to the name. */
  decoration?: ReactNode;

  /** Something to try, under the message. */
  children: ReactNode;
}

/** A message that isn't real, above what changes how it looks. */
export const SampleBox = ({ avatar, name, nameStyle, nameClassName, decoration, children }: SampleBoxProps) => (
  <div className={styles.box}>
    <div className={styles.message}>
      <img className={styles.avatar} src={avatar} alt="" />

      <div>
        <div className={styles.author}>
          <Text variant="body-md/semibold" className={clsx(nameClassName)} style={nameStyle} data-text={name}>
            {name}
          </Text>

          {decoration}
        </div>

        <Text variant="body-md/medium">{intl.string(t.GUILD_ROLE_SUBSCRIPTION_SETUP_FLAIR_PREVIEW_MESSAGE_TEXT)}</Text>
      </div>
    </div>

    {children}
  </div>
);
