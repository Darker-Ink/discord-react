import clsx from 'clsx';
import { CirclePlayIcon, Mask, MaskIDs, Text } from 'discord-mana';
import styles from './ForwardThumbnail.module.css';

const SIZE = 56;

interface ForwardThumbnailProps {
  url: string;
  isVideo?: boolean;

  /** How many attachments there are besides this one. */
  others: number;
}

export const ForwardThumbnail = ({ url, isVideo, others }: ForwardThumbnailProps) => {
  const picture = (
    <div className={clsx(styles.picture, { [styles.video]: isVideo })}>
      {isVideo ? <video src={url} muted preload="metadata" /> : <img src={url} alt="" />}
      {isVideo && <CirclePlayIcon className={styles.play} size="md" color="white" />}
    </div>
  );

  if (others <= 0) {
    return picture;
  }

  return (
    <div className={styles.pile}>
      <Mask mask={MaskIDs.FORWARD_ATTACHMENT_PILE_OVERFLOW} width={SIZE} height={SIZE}>
        {picture}
      </Mask>

      <Text className={styles.others} variant="body-xs/semibold">
        +{others}
      </Text>
    </div>
  );
};
