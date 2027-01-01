import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { useId, useRef, useState, type ChangeEvent } from 'react';
import {
  Emoji,
  EmojiIntention,
  Heading,
  HiddenVisually,
  IconButton,
  ImagePlusIcon,
  Menu,
  MenuItem,
  PencilIcon,
  Popout,
  ReactionIcon,
  Text,
  TrashIcon,
  UploadIcon,
} from 'discord-mana';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel } from '@/shared/hooks/useEntities';
import { readDataUri } from '@/shared/lib/readDataUri';
import type { NewMemberTask } from '@/features/channels/lib/newMemberTasks';
import styles from './TaskIconField.module.css';

type TaskIcon = Pick<NewMemberTask, 'emoji' | 'icon'>;

interface TaskIconFieldProps {
  value: TaskIcon;
  onChange: (value: TaskIcon) => void;
  guildId: string;

  /** The task's own. */
  channelId: string | null;
}

/** The picture of a task: an emoji or an uploaded image. */
export const TaskIconField = ({ value, onChange, guildId, channelId }: TaskIconFieldProps) => {
  const emojiPicker = useEmojiPicker(useChannel(channelId));
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [isPickingEmoji, setPickingEmoji] = useState(false);
  const { emoji, icon } = value;
  const hasIcon = Boolean(emoji || icon);

  const upload = async ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];

    // Without this, picking the same file again does nothing.
    input.value = '';

    if (file) {
      onChange({ icon: await readDataUri(file), emoji: null });
    }
  };

  const clear = () => {
    onChange({ icon: null, emoji: null });
    buttonRef.current?.focus();
  };

  const renderMenu = (closePopout: () => void) => (
    <Menu navId="task-icon" aria-label={intl.string(t.ACTIONS)} onClose={closePopout}>
      <MenuItem
        id="emoji"
        label={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_ICON_EMOJI)}
        leadingAccessory={{ type: 'icon', icon: ReactionIcon }}
        action={() => setPickingEmoji(true)}
      />

      <MenuItem
        id="upload"
        label={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_ICON_UPLOAD)}
        leadingAccessory={{ type: 'icon', icon: UploadIcon }}
        action={() => fileRef.current?.click()}
      />

      {hasIcon && (
        <MenuItem
          id="clear"
          color="danger"
          label={intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_ICON_REMOVE)}
          leadingAccessory={{ type: 'icon', icon: TrashIcon }}
          action={clear}
        />
      )}
    </Menu>
  );

  return (
    <div className={styles.field}>
      <div>
        <Heading id={titleId} variant="heading-sm/semibold" color="text-strong">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_ICON)}
        </Heading>

        <Text variant="body-xs/medium" color="text-muted">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_ACTION_ICON_EXPLAINER)}
        </Text>
      </div>

      <Popout
        targetElementRef={buttonRef}
        position="bottom"
        renderPopout={({ closePopout }) => renderMenu(() => closePopout())}
      >
        {(trigger) => (
          <div className={clsx(styles.picture, hasIcon && styles.icon)} onClick={hasIcon ? trigger.onClick : undefined}>
            {icon && (
              <>
                <HiddenVisually>
                  {intl.formatToPlainString(t.NEW_MEMBER_TASK_IMAGE_SELECTED, { name: icon })}
                </HiddenVisually>

                <img className={styles.image} src={icon} alt="" />
              </>
            )}

            {emoji && (
              <>
                <HiddenVisually>
                  {intl.formatToPlainString(t.NEW_MEMBER_TASK_EMOJI_SELECTED, { name: emoji.name })}
                </HiddenVisually>

                <Emoji
                  className={styles.emoji}
                  emojiId={emoji.id}
                  emojiName={emoji.name}
                  animated={emoji.animated}
                  size="jumbo"
                />
              </>
            )}

            <div className={hasIcon ? styles.editButton : undefined}>
              <IconButton
                {...trigger}
                buttonRef={buttonRef}
                // The icon around it opens the menu too.
                onClick={(event) => {
                  event.stopPropagation();
                  trigger.onClick?.(event);
                }}
                type="button"
                aria-label={hasIcon ? intl.string(t.EDIT) : intl.string(t.SELECT)}
                aria-describedby={titleId}
                aria-haspopup="menu"
                variant={hasIcon ? 'overlay-secondary' : 'secondary'}
                size={hasIcon ? 'sm' : 'md'}
                icon={hasIcon ? PencilIcon : ImagePlusIcon}
              />
            </div>
          </div>
        )}
      </Popout>

      <EmojiPopout
        targetRef={buttonRef}
        position="top"
        align="right"
        shouldShow={isPickingEmoji}
        onRequestClose={() => setPickingEmoji(false)}
        pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
        guildId={guildId}
        {...emojiPicker}
        onSelect={({ id, name, animated }) => onChange({ icon: null, emoji: { id, name, animated } })}
      />

      <input ref={fileRef} type="file" hidden accept=".jpg,.jpeg,.png" onChange={(event) => void upload(event)} />
    </div>
  );
};
