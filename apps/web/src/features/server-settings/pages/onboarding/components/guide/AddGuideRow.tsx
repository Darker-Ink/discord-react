import { intl, type PlainMessage } from '@discord/i18n';
import { CirclePlusIcon, Clickable, Text } from 'discord-mana';
import styles from './AddGuideRow.module.css';

interface AddGuideRowProps {
  label: PlainMessage;
  onClick: () => void;
}

export const AddGuideRow = ({ label, onClick }: AddGuideRowProps) => (
  <Clickable className={styles.button} onClick={onClick}>
    <CirclePlusIcon size="xs" color="currentColor" />

    <Text variant="body-md/normal" color="none">
      {intl.string(label)}
    </Text>
  </Clickable>
);
