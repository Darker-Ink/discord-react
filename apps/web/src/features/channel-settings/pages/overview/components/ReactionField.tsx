import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, EmojiIntention, Field, TextButton } from 'discord-mana';
import { useRef } from 'react';
import { ReactionPreview } from '@/features/channels/components/ReactionPreview';
import { toReactionEmoji } from '@/features/channels/lib/reactionEmoji';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './SplitSetting.module.css';

/** The emoji under every post of a forum. */
export const ReactionField = () => {
  const { channel, guild, values, canManage, change } = useOverview();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const emojiPicker = useEmojiPicker(channel);

  return (
    <Field
      label={intl.string(t.FORUM_DEFAULT_REACTION)}
      description={intl.string(t.FORUM_DEFAULT_REACTION_DESCRIPTION)}
    >
      <div className={styles.setting}>
        <div className={styles.buttons}>
          <ButtonGroup align="center">
            <EmojiPopout
              targetRef={buttonRef}
              position="right"
              align="center"
              pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
              guildId={guild.id}
              {...emojiPicker}
              onSelect={(emoji) => change({ reaction: toReactionEmoji(emoji) })}
            >
              {(trigger) => (
                <Button {...trigger} buttonRef={buttonRef} text={intl.string(t.SELECT_EMOJI)} disabled={!canManage} />
              )}
            </EmojiPopout>

            {values.reaction && (
              <TextButton variant="critical" text={intl.string(t.REMOVE)} onClick={() => change({ reaction: null })} />
            )}
          </ButtonGroup>
        </div>

        <div className={styles.preview}>
          <ReactionPreview emoji={values.reaction} />
        </div>
      </div>
    </Field>
  );
};
