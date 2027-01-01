import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import type { APIGuildForumDefaultReactionEmoji } from 'discord-api-types/v10';
import {
  Button,
  ButtonGroup,
  EmojiIntention,
  type EmojiPickerSelectedEmoji,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal } from '@/features/modals';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { client } from '@/shared/lib/client';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel } from '@/shared/hooks/useEntities';
import { ReactionPreview } from './ReactionPreview';
import styles from './DefaultReactionModal.module.css';

interface DefaultReactionModalProps extends ModalRenderProps {
  channel: { id: string; guild_id?: string; default_reaction_emoji?: APIGuildForumDefaultReactionEmoji | null };
}

/** The emoji under every post of a forum. */
export const DefaultReactionModal = ({ channel, ...props }: DefaultReactionModalProps) => {
  const saved = channel.default_reaction_emoji ?? null;
  const [emoji, setEmoji] = useState(saved);
  const emojiPicker = useEmojiPicker(useChannel(channel.id));
  const buttonRef = useRef<HTMLButtonElement>(null);

  const select = ({ id, name }: EmojiPickerSelectedEmoji) => {
    setEmoji(id ? { emoji_id: id, emoji_name: null } : { emoji_id: null, emoji_name: name });
  };

  /** Discord closes the modal either way and says nothing when it fails. */
  const save = () => client.channels.update(channel.id, { default_reaction_emoji: emoji }).catch(() => undefined);

  return (
    <FormModal
      {...props}
      title={intl.string(t.FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_TITLE)}
      subtitle={intl.string(t.FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_DESCRIPTION)}
      submitText={intl.string(t.SAVE)}
      focusesSubmit
      onSubmit={save}
      canSubmit={emoji?.emoji_id !== saved?.emoji_id || emoji?.emoji_name !== saved?.emoji_name}
    >
      <ReactionPreview emoji={emoji} />

      <ButtonGroup className={styles.buttons} size="sm">
        <EmojiPopout
          targetRef={buttonRef}
          position="right"
          align="center"
          pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
          guildId={channel.guild_id}
          {...emojiPicker}
          onSelect={select}
        >
          {(trigger) => (
            <Button
              {...trigger}
              buttonRef={buttonRef}
              type="button"
              variant="primary"
              text={intl.string(t.SELECT_EMOJI)}
            />
          )}
        </EmojiPopout>

        {emoji && (
          <Button
            type="button"
            variant="critical-secondary"
            text={intl.string(t.REMOVE)}
            onClick={() => setEmoji(null)}
          />
        )}
      </ButtonGroup>
    </FormModal>
  );
};
