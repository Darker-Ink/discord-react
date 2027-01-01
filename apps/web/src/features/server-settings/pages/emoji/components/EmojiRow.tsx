import { ExpressionLimits, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { animated, useSpring } from '@react-spring/web';
import { clsx } from 'clsx';
import { EditableText, IconButton, PencilIcon, Tooltip, TrashIcon } from 'discord-mana';
import { useState } from 'react';
import { AuthorCell } from '@/features/server-settings/components/expressions/AuthorCell';
import hoverStyles from '@/features/server-settings/components/HoverRow.module.css';
import { deleteEmoji } from '@/features/server-settings/lib/deleteEmoji';
import { fixEmojiName } from '@/features/server-settings/lib/emojiImage';
import { getEmojiServers } from '@/features/server-settings/lib/emojiServers';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { getEmojiURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import styles from './EmojiRow.module.css';

const GROW = { mass: 10, tension: 1500, friction: 115 };
const FADE = { duration: 200, clamp: true };

interface EmojiNameProps {
  guildId: string;
  emoji: Guild['emojis'][number];
  disabled: boolean;
}

const EmojiName = ({ guildId, emoji, disabled }: EmojiNameProps) => {
  const saved = emoji.name ?? '';
  const [lastSaved, setLastSaved] = useState(saved);
  const [name, setName] = useState(saved);

  // Someone else can change it too.
  if (saved !== lastSaved) {
    setLastSaved(saved);
    setName(saved);
  }

  const save = () => {
    if (name === saved) {
      return;
    }

    const fixed = fixEmojiName(name);

    setName(fixed);

    if (fixed !== saved && emoji.id) {
      client.expressions.updateEmoji(guildId, emoji.id, { name: fixed }).catch(() => {});
    }
  };

  return (
    <div className={styles.name}>
      <EditableText
        hideLabel
        label={intl.string(t.GUILD_SETTINGS_EMOJI_ALIAS_PLACEHOLDER)}
        name={intl.string(t.GUILD_SETTINGS_EMOJI_ALIAS_PLACEHOLDER)}
        size="sm"
        textVariant="body-md/normal"
        fullWidth={false}
        minLength={1}
        maxLength={ExpressionLimits.EmojiName}
        autoComplete="off"
        disabled={disabled}
        value={name}
        onChange={setName}
        onCommit={save}
      />
    </div>
  );
};

interface EmojiRowProps {
  guildId: string;
  emoji: Guild['emojis'][number];
  canManage: boolean;

  /** Lets it pop up. */
  isNew: boolean;
}

export const EmojiRow = ({ guildId, emoji, canManage, isNew }: EmojiRowProps) => {
  const isStill = useReducedMotion();
  const { id, name, animated: isAnimated = false, available = true, user } = emoji;

  const { scale } = useSpring({ from: { scale: isNew ? 2 : 1 }, scale: 1, config: GROW, immediate: isStill });
  const { opacity } = useSpring({ from: { opacity: isNew ? 0 : 1 }, opacity: 1, config: FADE, immediate: isStill });

  if (!id || !user) {
    return null;
  }

  const edit = () => {
    void serverSettingsModals.emoji.open({
      image: { id, name: name ?? '', animated: isAnimated },
      guildId,
      servers: getEmojiServers(),
    });
  };

  return (
    <div className={clsx(hoverStyles.row, styles.row)} role="row">
      <div className={styles.imageColumn}>
        <Tooltip text={available ? null : intl.string(t.EMOJI_DISABLED_PREMIUM_TIER_LOST)}>
          <animated.div style={{ scale, opacity }}>
            <div
              className={clsx(styles.image, { [styles.unavailable]: !available })}
              style={{ backgroundImage: `url(${getEmojiURL({ id, animated: isAnimated })})` }}
            />
          </animated.div>
        </Tooltip>
      </div>

      <div className={styles.column}>
        <EmojiName guildId={guildId} emoji={emoji} disabled={!canManage} />
      </div>

      <div className={styles.column}>
        <AuthorCell guildId={guildId} user={user} />
      </div>

      {canManage && (
        <div className={styles.tools}>
          <Tooltip text={intl.string(t.EDIT_EMOJI)} aria-label={intl.string(t.EDIT_EMOJI)}>
            <IconButton
              size="sm"
              variant="secondary"
              icon={PencilIcon}
              aria-label={intl.string(t.EDIT_EMOJI)}
              onClick={edit}
            />
          </Tooltip>

          <Tooltip text={intl.string(t.DELETE_EMOJI)} aria-label={intl.string(t.DELETE_EMOJI)}>
            <IconButton
              size="sm"
              variant="critical-secondary"
              icon={TrashIcon}
              aria-label={intl.string(t.DELETE_EMOJI)}
              onClick={() => void deleteEmoji(guildId, id).catch(() => {})}
            />
          </Tooltip>
        </div>
      )}
    </div>
  );
};
