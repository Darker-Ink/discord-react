import { ChevronSmallRightIcon, Clickable, Stack, Text } from 'discord-mana';
import styles from './LinkRow.module.css';

interface LinkRowProps {
  text: string;
  url: string;
}

export const LinkRow = ({ text, url }: LinkRowProps) => (
  <Clickable className={styles.row} onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>
    <Stack direction="horizontal" gap={16} align="center">
      <Text variant="body-md/semibold" color="text-strong">
        {text}
      </Text>
    </Stack>

    <ChevronSmallRightIcon />
  </Clickable>
);
