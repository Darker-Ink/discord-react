import { Avatar, GuildIcon, getDefaultAvatarURL } from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { getDisplayName, getUserTag } from '@/shared/lib/userNames';
import type {
  GroupEntry,
  QuickSwitcherResult,
  QuickSwitcherRow as Row,
} from '@/features/account/lib/quickSwitcher/types';
import styles from './QuickSwitcherRow.module.css';
import { RowContent } from './RowContent';

interface QuickSwitcherRowProps {
  id: string;
  row: Row;
  isSelected: boolean;
  onHover: () => void;
  onClick: () => void;
}

const getGroupIcon = ({ group, recipients }: GroupEntry) => {
  if (group.icon) {
    return `https://cdn.discordapp.com/channel-icons/${group.id}/${group.icon}.webp?size=40`;
  }

  return recipients[0] && getDefaultAvatarURL(recipients[0], 20);
};

const renderContent = (result: QuickSwitcherResult) => {
  switch (result.type) {
    case 'user':
      return (
        <RowContent
          icon={<Avatar src={getDefaultAvatarURL(result.user, 20)} size="SIZE_20" status={result.status} aria-hidden />}
          name={getDisplayName(result.user)}
          username={getUserTag(result.user)}
          mentions={result.mentions}
        />
      );

    case 'group':
      return (
        <RowContent
          icon={<Avatar src={getGroupIcon(result)} size="SIZE_20" aria-hidden />}
          name={result.group.name}
          mentions={result.mentions}
        />
      );

    case 'guild':
      return (
        <RowContent
          icon={<GuildIcon guild={result.guild} size="Mini" className={styles.guildIcon} tabIndex={-1} />}
          name={result.guild.name}
          note="Server"
          isUnread={result.isUnread}
        />
      );

    default:
      return (
        <RowContent
          icon={<ChannelIcon channel={result.channel} size="xs" />}
          name={result.channel.name ?? ''}
          note={result.categoryName}
          trailing={result.guildName}
          mentions={result.mentions}
          isUnread={result.isUnread}
        />
      );
  }
};

export const QuickSwitcherRow = ({ id, row, isSelected, onHover, onClick }: QuickSwitcherRowProps) => {
  if (row.type === 'header') {
    return (
      <div className={styles.header} role="presentation">
        {row.text}
      </div>
    );
  }

  return (
    <div
      id={id}
      className={styles.row}
      role="option"
      aria-selected={isSelected}
      onMouseMove={onHover}
      onClick={onClick}
    >
      {renderContent(row)}
    </div>
  );
};
