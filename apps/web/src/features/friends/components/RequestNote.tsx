import { intl, t } from '@discord-react/intl';
import { Clickable, EyeIcon, QuoteIcon, Text, tokens } from 'discord-mana';
import { useState } from 'react';
import styles from './RequestNote.module.css';

interface RequestNoteProps {
  note: string;

  /** The notes of strangers only show after a click. */
  isHidden: boolean;
}

/** What someone wrote with their friend request. */
export const RequestNote = ({ note, isHidden: isHiddenAtFirst }: RequestNoteProps) => {
  const [isHidden, setIsHidden] = useState(isHiddenAtFirst);

  return isHidden ? (
    <Clickable className={styles.hidden} onClick={() => setIsHidden(false)}>
      <EyeIcon size="sm" color={tokens.colors.TEXT_BRAND} />

      <Text variant="body-sm/medium" color="text-brand">
        {intl.string(t.VIEW_FRIEND_REQUEST_NOTE)}
      </Text>
    </Clickable>
  ) : (
    <div className={styles.note}>
      <QuoteIcon size="xxs" color={tokens.colors.ICON_SUBTLE} />

      <Text variant="body-sm/normal" color="text-subtle">
        {note}
      </Text>
    </div>
  );
};
