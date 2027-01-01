import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Emoji, Text, Tooltip, type APIPollMedia } from 'discord-mana';
import styles from './PollAnswerTab.module.css';

interface PollAnswerTabProps {
  media: APIPollMedia;
  votes: number;
  isSelected: boolean;
  onSelect: () => void;
}

export const PollAnswerTab = ({ media: { emoji, text }, votes, isSelected, onSelect }: PollAnswerTabProps) => (
  <Clickable
    role="tab"
    aria-selected={isSelected}
    aria-label={intl.formatToPlainString(t.POLL_ANSWER_VOTES_MODAL_VOTE_TAB, { numVotes: votes, option: text })}
    tabIndex={isSelected ? 0 : -1}
    className={clsx(styles.tab, { [styles.selected]: isSelected })}
    onClick={onSelect}
  >
    {emoji && <Emoji className={styles.emoji} emojiId={emoji.id} emojiName={emoji.name} animated={emoji.animated} />}

    <Text variant="body-md/semibold" color="text-default" lineClamp={1}>
      <Tooltip ariaHidden overflowOnly hideOnClick={false} position="left" delay={500} text={text}>
        <div className={styles.text}>
          <span>{text}</span>
        </div>
      </Tooltip>
    </Text>

    <Text className={styles.votes} variant="body-md/semibold" color="text-default">
      ({intl.data.formatNumber(votes)})
    </Text>
  </Clickable>
);
