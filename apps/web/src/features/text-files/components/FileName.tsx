import { Text, Tooltip } from 'discord-mana';
import { formatRoundedSize } from '@/shared/lib/formatRoundedSize';
import styles from './FileName.module.css';

interface FileNameProps {
  name: string;

  /** In bytes. */
  size: number;
}

export const FileName = ({ name, size }: FileNameProps) => (
  <div className={styles.section}>
    <div className={styles.name}>
      <Tooltip text={`${name} (${formatRoundedSize(size)})`}>
        <Text variant="body-sm/normal" color="text-default" className={styles.text}>
          {name}
        </Text>
      </Tooltip>
    </div>

    <Text variant="body-xs/normal" color="text-subtle">
      {formatRoundedSize(size)}
    </Text>
  </div>
);
