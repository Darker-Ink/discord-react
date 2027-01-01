import { ChannelType, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { ArrowsUpDownIcon, ChevronSmallDownIcon, ChevronSmallUpIcon, Clickable, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import styles from './SortButton.module.css';
import { SortMenu } from './SortMenu';

export const SortButton = ({ forum }: { forum: Channel }) => {
  const ref = useRef<HTMLDivElement>(null);

  const label = intl.string(
    forum.type === ChannelType.GuildMedia ? t.MEDIA_CHANNEL_SORT : t.FORUM_CHANNEL_SORT_AND_VIEW,
  );

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="left"
      renderPopout={({ closePopout }) => <SortMenu forum={forum} onClose={closePopout} />}
    >
      {(props, { isShown }) => {
        const Chevron = isShown ? ChevronSmallUpIcon : ChevronSmallDownIcon;

        return (
          <Clickable {...props} innerRef={ref} className={styles.button} aria-label={label}>
            <ArrowsUpDownIcon size="xs" color="currentColor" />

            <Text className={styles.text} variant="body-sm/medium" color="currentColor">
              {label}
            </Text>

            <Chevron size="custom" color="currentColor" width={20} height={20} />
          </Clickable>
        );
      }}
    </Popout>
  );
};
