import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { BoostGemIcon, BoostGemOutlineIcon, BoostTier3Icon, Button, Heading, LockIcon, Text } from 'discord-mana';
import placeholder from '@/features/server-settings/assets/sticker-placeholder.svg';
import { useExpressionAccess } from '@/features/server-settings/hooks/useExpressionAccess';
import { serverSettingsModals } from '@/features/server-settings/modals';
import type { StickerLevel } from '@/features/server-settings/pages/stickers/lib/stickerLevels';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { StickerCard } from './StickerCard';
import styles from './StickerLevelCard.module.css';

const COLUMNS = 5;
const ICONS = [undefined, BoostGemOutlineIcon, BoostGemIcon, BoostTier3Icon];

const Placeholder = () => (
  <div className={styles.placeholder}>
    <img width={70} src={placeholder} alt={intl.string(t.GUILD_STICKER_SETTINGS_PLACEHOLDER_ALT)} />
  </div>
);

const LockedSlots = ({ level: { level, slots, totalSlots } }: { level: StickerLevel }) => (
  <div className={styles.empty}>
    <img className={styles.lockedImage} src={placeholder} alt={intl.string(t.GUILD_STICKER_SETTINGS_EMPTY_ALT)} />

    <Text variant="body-md/normal" color="text-default">
      {level === 1
        ? intl.formatToPlainString(t.GUILD_STICKER_SETTINGS_ADDITIONAL_SLOTS_WITHOUT_TOTAL, { numAdditional: slots })
        : intl.formatToPlainString(t.GUILD_STICKER_SETTINGS_ADDITIONAL_SLOTS, {
            numAdditional: slots,
            numTotal: totalSlots,
          })}
    </Text>
  </div>
);

interface StickerLevelCardProps {
  guild: Guild;
  level: StickerLevel;
}

/** The stickers in the slots that come with one boost level. */
export const StickerLevelCard = ({ guild, level }: StickerLevelCardProps) => {
  const { canCreate } = useExpressionAccess(guild.id);
  const emojiGuilds = useEmojiGuilds();
  const { name, boosts, slots, stickers, isLocked } = level;
  const canUpload = level.isNext && canCreate;
  const hasGrid = canUpload || stickers.length > 0;
  const Icon = ICONS[level.level];

  // They fill up the row.
  const placeholders = canUpload ? Math.min(COLUMNS - (stickers.length % COLUMNS), slots - stickers.length) : 0;

  return (
    <div className={styles.level}>
      <div className={clsx(styles.header, { [styles.locked]: isLocked, [styles.alone]: hasGrid })}>
        {Icon && <Icon size="custom" width={32} height={32} color="currentColor" className={styles.icon} />}

        <div className={styles.title}>
          <Heading variant="heading-sm/semibold" color="text-strong">
            {intl.string(name)}
          </Heading>

          {!isLocked && (
            <Text variant="body-xs/normal">
              {intl.format(t.GUILD_STICKER_SETTINGS_REMAINING_SLOTS_AVAILABLE, {
                numTotal: slots,
                numAvailable: slots - stickers.length,
              })}
            </Text>
          )}
        </div>

        {canUpload && (
          <Button
            size="sm"
            text={intl.string(t.GUILD_STICKER_GRID_UPLOAD_LABEL)}
            onClick={() => void serverSettingsModals.sticker.open({ guild, emojiGuilds })}
          />
        )}

        {isLocked && (
          <>
            <Text variant="body-md/normal">
              {intl.format(t.GUILD_SETTINGS_PREMIUM_GUILD_TIER_REQUIREMENT, { required: boosts, decorator: '' })}
            </Text>

            <LockIcon size="custom" width={30} height={30} color="currentColor" className={styles.lock} />
          </>
        )}
      </div>

      <div className={clsx(!hasGrid && styles.body)}>
        {hasGrid && (
          <div className={styles.grid}>
            {stickers.map((sticker) => (
              <StickerCard key={sticker.id} guild={guild} sticker={sticker} isLocked={isLocked} />
            ))}

            {Array.from({ length: placeholders }, (_, index) => (
              <Placeholder key={index} />
            ))}
          </div>
        )}

        {!hasGrid && isLocked && <LockedSlots level={level} />}

        {!hasGrid && !isLocked && (
          <div className={clsx(styles.empty, styles.unused)}>
            <Text variant="body-md/normal" color="text-default">
              {intl.string(t.GUILD_STICKER_UNUSED_TIER)}
            </Text>
          </div>
        )}
      </div>
    </div>
  );
};
