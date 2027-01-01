import { useRef, useState } from 'react';
import type { APIGuildForumDefaultReactionEmoji } from 'discord-api-types/v10';
import {
  Button,
  ButtonGroup,
  EmojiIntention,
  type EmojiPickerGuild,
  type EmojiPickerSelectedEmoji,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { client } from '@/shared/lib/client';
import { ReactionPreview } from './ReactionPreview';
import styles from './DefaultReactionModal.module.css';

interface DefaultReactionModalProps extends ModalRenderProps {
  channel: { id: string; guild_id?: string; default_reaction_emoji?: APIGuildForumDefaultReactionEmoji | null };

  /** The server and its emoji. */
  emojiGuilds?: EmojiPickerGuild[];
}

/** The emoji under every post of a forum. */
export const DefaultReactionModal = ({ channel, emojiGuilds, ...props }: DefaultReactionModalProps) => {
  const saved = channel.default_reaction_emoji ?? null;
  const [emoji, setEmoji] = useState(saved);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const select = ({ id, name }: EmojiPickerSelectedEmoji) => {
    setEmoji(id ? { emoji_id: id, emoji_name: null } : { emoji_id: null, emoji_name: name });
  };

  const save = async () => {
    try {
      await client.channels.update(channel.id, { default_reaction_emoji: emoji });
    } catch {
      throw new UserError('Failed to save default reaction');
    }
  };

  return (
    <FormModal
      {...props}
      title="Choose a default reaction"
      subtitle="Pick a default emoji that your members will use to react to a post from this channel."
      submitText="Save"
      canSubmit={emoji?.emoji_id !== saved?.emoji_id || emoji?.emoji_name !== saved?.emoji_name}
      onSubmit={save}
    >
      <ReactionPreview emoji={emoji} />

      <ButtonGroup className={styles.buttons} size="sm">
        <EmojiPopout
          targetRef={buttonRef}
          position="right"
          align="center"
          pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
          guildId={channel.guild_id}
          guilds={emojiGuilds}
          onSelect={select}
        >
          {(trigger) => (
            <Button {...trigger} buttonRef={buttonRef} type="button" variant="primary" text="Select emoji" />
          )}
        </EmojiPopout>

        {emoji && <Button type="button" variant="critical-secondary" text="Remove" onClick={() => setEmoji(null)} />}
      </ButtonGroup>
    </FormModal>
  );
};
