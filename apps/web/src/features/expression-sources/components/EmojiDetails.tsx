import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, ChevronSmallDownIcon, Clickable, Text } from 'discord-mana';
import { useEmojiDetails } from '@/features/expression-sources/hooks/useEmojiDetails';
import { useFittingPopout } from '@/features/expression-sources/hooks/useFittingPopout';
import { visitGuild } from '@/features/expression-sources/lib/openGuild';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './EmojiDetails.module.css';
import { ExpressionList } from './ExpressionList';
import { OtherEmojis } from './OtherEmojis';
import { SourceLoader } from './SourceFrame';
import { SourceGuild } from './SourceGuild';

interface DetailsToggleProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const DetailsToggle = ({ isOpen, onOpenChange }: DetailsToggleProps) => (
  <Clickable className={styles.toggle} aria-expanded={isOpen} onClick={() => onOpenChange(!isOpen)}>
    <Text variant="body-sm/normal" color="none">
      {intl.string(t.INVENTORY_EMOJI_DETAILS_V2)}
    </Text>

    <ChevronSmallDownIcon size="xs" color="currentColor" className={clsx(styles.arrow, !isOpen && styles.closed)} />
  </Clickable>
);

interface EmojiDetailsProps extends DetailsToggleProps {
  emojiId: string;

  /** Closes the popout it's in. */
  onClose: () => void;

  /** Fits the popout in the window again. */
  onResize: () => void;
}

const OpenDetails = ({ emojiId, onOpenChange, onClose, onResize }: EmojiDetailsProps) => {
  const { isLoading, guild, description, canJoin, isPublic, hasOthers } = useEmojiDetails(emojiId);

  useFittingPopout(onResize, isLoading);

  if (isLoading) {
    return (
      <>
        <DetailsToggle isOpen onOpenChange={onOpenChange} />
        <SourceLoader isBare />
      </>
    );
  }

  const visit = (guildId: string) => {
    onClose();
    void visitGuild(guildId);
  };

  return (
    <div className={styles.details}>
      <Text variant="body-sm/normal">{description}</Text>

      {guild && isPublic && (
        <>
          <div className={styles.guild}>
            <SourceGuild guild={guild} isJoined={false} hasJoinButton={canJoin} onClose={onClose} />
          </div>

          {hasOthers && (
            <ExpressionList>
              <OtherEmojis emojis={guild.emojis ?? []} emojiId={emojiId} />
            </ExpressionList>
          )}

          {canJoin && (
            <div className={styles.button}>
              <Button size="sm" text={intl.string(t.NUF_JOIN_SERVER_BUTTON)} onClick={() => visit(guild.id)} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

/** A button that shows where a custom emoji is from. There's none for emojis from the user's own servers. */
export const EmojiDetails = (props: EmojiDetailsProps) => {
  const isKnown = useClientStore('expressions', ({ emojis }) => props.emojiId in emojis);

  if (isKnown) {
    return null;
  }

  return props.isOpen ? <OpenDetails {...props} /> : <DetailsToggle {...props} />;
};
