import { isCategory, type Channel } from '@discord/core';
import { Clickable, Text, Tooltip } from 'discord-mana';
import clsx from 'clsx';
import { useLocation } from 'wouter';
import { splitHighlights } from '@/features/search/lib/highlight';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './ChannelResultsHeader.module.css';

const ParentName = ({ parent, onOpen }: { parent: Channel; onOpen: (channel: Channel) => void }) => {
  const isOpenable = !isCategory(parent);

  const content = (
    <>
      <ChannelIcon className={styles.parentIcon} channel={parent} size="xxs" />

      <Text className={styles.parentName} variant="body-xs/medium" color="text-default" lineClamp={1}>
        {parent.name}
      </Text>
    </>
  );

  return isOpenable ? (
    <Clickable
      className={clsx(styles.parent, styles.openable)}
      onClick={(event) => {
        event.stopPropagation();
        onOpen(parent);
      }}
    >
      {content}
    </Clickable>
  ) : (
    <div className={styles.parent}>{content}</div>
  );
};

interface ChannelResultsHeaderProps {
  channel: Channel;

  /** What was searched for. */
  words: ReadonlySet<string>;
}

/** The name of a channel above its messages, and what the channel is in. */
export const ChannelResultsHeader = ({ channel, words }: ChannelResultsHeaderProps) => {
  const [, navigate] = useLocation();
  const parent = useChannel(channel.parent_id);
  const name = useChannelName(channel);

  const open = ({ guild_id: guildId, id }: Channel) => navigate(getChannelPath(guildId, id));

  return (
    <Clickable className={styles.header} onClick={() => open(channel)}>
      <ChannelIcon className={styles.icon} channel={channel} size="xs" />

      <div className={styles.nameBox}>
        <Tooltip text={name} overflowOnly asContainer>
          <Text tag="span" className={styles.name} variant="body-md/medium" color="text-strong">
            {splitHighlights(name, words).map(({ text, isHighlighted }, index) => (
              <span key={index} className={isHighlighted ? 'highlight' : undefined}>
                {text}
              </span>
            ))}
          </Text>
        </Tooltip>
      </div>

      {parent && <ParentName parent={parent} onOpen={open} />}
    </Clickable>
  );
};
