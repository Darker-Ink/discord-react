import { intl, t } from '@discord/i18n';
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
import { FormModalFrame, useSubmit } from '@/features/modals';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { client } from '@/shared/lib/client';
import { ReactionPreview } from './ReactionPreview';
import { SaveErrorText } from './SaveErrorText';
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

  const { submit, isPending, error } = useSubmit(
    () => client.channels.update(channel.id, { default_reaction_emoji: emoji }),
    props.onClose,
  );

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending, error: undefined }}
      title={intl.string(t.FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_TITLE)}
      subtitle={intl.string(t.FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_DESCRIPTION)}
      submitText={intl.string(t.SAVE)}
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
          guilds={emojiGuilds}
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

      {error && <SaveErrorText>{intl.string(t.FORUM_CHANNEL_ONBOARDING_DEFAULT_REACTION_MODAL_ERROR)}</SaveErrorText>}
    </FormModalFrame>
  );
};
