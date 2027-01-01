import { Permissions, type SoundboardSound, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Avatar,
  Clickable,
  Emoji,
  getAvatarSize,
  IconButton,
  ImageIcon,
  PencilIcon,
  Text,
  Tooltip,
  TrashIcon,
  useProfileAssets,
  WaveformIcon,
} from 'discord-mana';
import { useExpressionAccess } from '@/features/server-settings/hooks/useExpressionAccess';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { openFullProfile } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useEmojiGuilds } from '@/shared/hooks/useEmojiGuilds';
import { useUser } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { getUserTag } from '@/shared/lib/names';
import { SoundMenu } from './SoundMenu';
import styles from './SoundRow.module.css';

const SoundAuthor = ({ user }: { user: User }) => {
  const assets = useProfileAssets();
  const tag = getUserTag(user);

  return (
    <Clickable className={styles.author} onClick={() => openFullProfile(user)}>
      <Avatar
        size="SIZE_24"
        src={assets.profileAvatarURL({ user, canAnimate: false, size: getAvatarSize('SIZE_24') })}
        aria-label={tag}
      />

      <Text variant="body-sm/normal" lineClamp={1}>
        {tag}
      </Text>
    </Clickable>
  );
};

interface SoundRowProps {
  guildId: string;
  sound: SoundboardSound;
  onPlay: () => void;
}

export const SoundRow = ({ guildId, sound, onPlay }: SoundRowProps) => {
  const { name, emoji_id: emojiId, emoji_name: emojiName, user_id: userId = sound.user?.id } = sound;
  const author = useUser(userId);
  const emojiGuilds = useEmojiGuilds();
  const { can } = useGuildPermissions(guildId);
  const { canManage } = useExpressionAccess(guildId);

  const edit = () => void serverSettingsModals.sound.open({ guildId, sound, emojiGuilds });

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <SoundMenu {...props} sound={sound} onEdit={can(Permissions.ManageGuildExpressions) ? edit : undefined} />
  ));

  return (
    <div className={styles.row}>
      {emojiId || emojiName ? (
        <Emoji emojiId={emojiId} emojiName={emojiName} className={styles.emoji} />
      ) : (
        <ImageIcon size="md" color="currentColor" className={styles.emoji} />
      )}

      <Clickable className={styles.name} onClick={onPlay} onContextMenu={openContextMenu}>
        <Text variant="body-sm/normal" lineClamp={1}>
          {name}
        </Text>

        <Tooltip text={intl.string(t.USER_SETTINGS_NOTIFICATIONS_PREVIEW_SOUND)}>
          <WaveformIcon size="custom" width={16} height={16} className={styles.playIcon} />
        </Tooltip>
      </Clickable>

      {author && <SoundAuthor user={author} />}

      {canManage(userId) && (
        <div className={styles.tools}>
          <Tooltip ariaHidden text={intl.string(t.EDIT)}>
            <IconButton
              size="sm"
              variant="secondary"
              icon={PencilIcon}
              aria-label={intl.string(t.EDIT)}
              onClick={edit}
            />
          </Tooltip>

          <Tooltip ariaHidden text={intl.string(t.DELETE)}>
            <IconButton
              size="sm"
              variant="critical-secondary"
              icon={TrashIcon}
              aria-label={intl.string(t.DELETE)}
              onClick={() => void serverSettingsModals.deleteSoundboardSound.open({ guildId, sound })}
            />
          </Tooltip>
        </div>
      )}

      {contextMenu}
    </div>
  );
};
