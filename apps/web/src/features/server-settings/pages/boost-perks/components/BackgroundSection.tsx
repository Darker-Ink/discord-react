import { intl, t, type PlainMessage } from '@discord/i18n';
import { Button, Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { UnlockButton, useUnlock } from '@/features/boosts';
import { BackgroundBox } from './BackgroundBox';
import styles from './BackgroundSection.module.css';
import { PerkColumns } from './PerkColumns';
import { PerkHeading } from './PerkHeading';

interface BackgroundSectionProps {
  guildId: string;
  title: PlainMessage;
  description: PlainMessage;

  /** The size it should have. */
  hint: ReactNode;

  url: string | null;
  isUnlocked: boolean;
  disabled: boolean;

  /** What unlocks it, from `PowerupSku`, and the name of that level. */
  skuId: string;

  level: PlainMessage;

  onPick: () => void;
  onRemove: () => void;
}

/** A background of the server that it can have with enough boosts. */
export const BackgroundSection = ({
  guildId,
  title,
  description,
  hint,
  url,
  isUnlocked,
  disabled,
  skuId,
  level,
  onPick,
  onRemove,
}: BackgroundSectionProps) => {
  const unlock = useUnlock(guildId, skuId);
  const box = <BackgroundBox url={url} onPick={isUnlocked && !disabled ? onPick : undefined} onRemove={onRemove} />;

  return (
    <PerkColumns
      picture={
        isUnlocked ? (
          box
        ) : (
          <Clickable aria-hidden tabIndex={-1} onClick={unlock}>
            {box}
          </Clickable>
        )
      }
    >
      <PerkHeading guildId={guildId} title={title} isUnlocked={isUnlocked} skuId={skuId} level={level} />

      <Text className={styles.text} variant="body-sm/medium" color="text-subtle">
        {intl.string(description)}
      </Text>

      <Text className={styles.text} variant="body-sm/medium" color="text-subtle">
        {hint}
      </Text>

      <div className={styles.button}>
        {isUnlocked ? (
          <Button text={intl.string(t.UPLOAD_BACKGROUND)} disabled={disabled} onClick={onPick} />
        ) : (
          <UnlockButton guildId={guildId} skuId={skuId} />
        )}
      </div>
    </PerkColumns>
  );
};
