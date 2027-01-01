import { getErrorMessage, type Guild, type Sticker } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, PencilIcon, Spinner, Text, Tooltip, useProfileAssets, XSmallIcon } from 'discord-mana';
import { useEffect, useState } from 'react';
import { StickerImage } from '@/features/server-settings/components/sticker/StickerImage';
import { useExpressionAccess } from '@/features/server-settings/hooks/useExpressionAccess';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';
import styles from './StickerCard.module.css';

const ERROR_DURATION = 4000;
const AVATAR_SIZE = 16;

const StickerAuthor = ({ guildId, userId }: { guildId: string; userId: string }) => {
  const user = useUser(userId);
  const nick = useMember(guildId, userId)?.nick;
  const assets = useProfileAssets();

  return (
    user && (
      <div className={styles.author}>
        <img
          className={styles.avatar}
          src={assets.profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE })}
          alt=""
        />

        <Text variant="body-xs/normal" color="text-default" lineClamp={1}>
          {nick ?? getDisplayName(user)}
        </Text>
      </div>
    )
  );
};

const useRemoving = (sticker: Sticker, guildId: string) => {
  const [isRemoving, setRemoving] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const timeout = setTimeout(() => setError(undefined), ERROR_DURATION);

    return () => clearTimeout(timeout);
  }, [error]);

  const remove = async () => {
    setError(undefined);
    setRemoving(true);

    try {
      await client.expressions.deleteSticker(guildId, sticker.id);
    } catch (caught) {
      setError(getErrorMessage(caught) ?? undefined);
      setRemoving(false);
    }
  };

  return { isRemoving, error, remove };
};

interface StickerCardProps {
  guild: Guild;
  sticker: Sticker;
  isLocked: boolean;
}

export const StickerCard = ({ guild, sticker, isLocked }: StickerCardProps) => {
  const { canManage } = useExpressionAccess(guild.id);
  const emojiGuilds = useEmojiGuilds();
  const { isRemoving, error, remove } = useRemoving(sticker, guild.id);

  return (
    <Tooltip asContainer forceOpen={!!error} text={error}>
      <div className={clsx(styles.card, { [styles.locked]: isLocked })}>
        <div className={clsx(styles.content, { [styles.removing]: isRemoving })}>
          <div className={styles.sticker}>
            <StickerImage sticker={sticker} size={72} />
          </div>

          <div>
            <Text variant="body-xs/semibold" color="text-strong" className={styles.name}>
              {sticker.name}
            </Text>

            {sticker.user && <StickerAuthor guildId={guild.id} userId={sticker.user.id} />}
          </div>

          {canManage(sticker.user?.id) && (
            <div className={styles.actions}>
              <Clickable
                className={styles.action}
                aria-label={intl.string(t.EDIT)}
                onClick={() => void serverSettingsModals.sticker.open({ guild, sticker, emojiGuilds })}
              >
                <PencilIcon size="xs" color="currentColor" />
              </Clickable>

              <Clickable
                className={clsx(styles.action, styles.remove)}
                aria-label={intl.string(t.REMOVE)}
                onClick={() => void remove()}
              >
                <XSmallIcon size="xs" color="currentColor" />
              </Clickable>
            </div>
          )}
        </div>

        {isRemoving && <Spinner className={styles.spinner} />}
      </div>
    </Tooltip>
  );
};
