import { Button, Clickable, darkenForWhiteText, Text, tokens, useImagePalette } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './InviteCard.module.css';

const FALLBACK = tokens.unsafe_rawColors.PRIMARY_600.resolve({ saturation: 1 }).hex();

interface InviteCardProps {
  header: string;
  title: string;
  imageUrl?: string | null;

  /** Instead of a picture. */
  logo?: ReactNode;

  details: ReactNode;
  action?: { label: string; onClick: () => void; isDisabled: boolean; isLoading: boolean; disabledReason?: string };

  /** On the picture and the texts. */
  onClick?: () => void;
}

/** An invite in a message, in the colors of its picture. */
export const InviteCard = ({ header, title, imageUrl, logo, details, action, onClick }: InviteCardProps) => {
  const [first, second = first] = useImagePalette(imageUrl, FALLBACK).map(darkenForWhiteText);

  const content = (
    <>
      {(imageUrl || logo) && (
        <div className={styles.image} style={imageUrl ? { backgroundImage: `url("${imageUrl}")` } : undefined}>
          {logo}
        </div>
      )}

      <div className={styles.texts}>
        <Text className={styles.title} variant="body-md/semibold" color="none" lineClamp={1}>
          {title}
        </Text>

        <div className={styles.secondary}>{details}</div>
      </div>
    </>
  );

  return (
    <div className={styles.card} style={{ background: `linear-gradient(45deg, ${first}, ${second})` }}>
      <Text className={styles.secondary} variant="body-sm/semibold" color="none">
        {header}
      </Text>

      {onClick ? (
        <Clickable className={styles.content} onClick={onClick}>
          {content}
        </Clickable>
      ) : (
        <div className={styles.content}>{content}</div>
      )}

      {action && (
        <div className={styles.action}>
          <Button
            variant="overlay-primary"
            text={action.label}
            disabled={action.isDisabled}
            loading={action.isLoading}
            onClick={action.onClick}
            fullWidth
          />

          {action.isDisabled && action.disabledReason && (
            <Text className={styles.secondary} variant="body-xs/medium" color="none">
              {action.disabledReason}
            </Text>
          )}
        </div>
      )}
    </div>
  );
};
