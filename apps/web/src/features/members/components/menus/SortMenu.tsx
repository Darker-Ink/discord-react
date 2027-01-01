import { MemberSort } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuRadioItem } from 'discord-mana';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';
import { client } from '@/shared/lib/client';

const ORDERS = [
  { sort: MemberSort.NewestInGuild, label: t.MEMBER_SAFETY_GUILD_JOINED_AT_DESC },
  { sort: MemberSort.OldestInGuild, label: t.MEMBER_SAFETY_GUILD_JOINED_AT_ASC },
  { sort: MemberSort.NewestOnDiscord, label: t.MEMBER_SAFETY_USER_JOINED_AT_DESC },
  { sort: MemberSort.OldestOnDiscord, label: t.MEMBER_SAFETY_USER_JOINED_AT_ASC },
];

export const SortMenu = ({ guildId, onClose }: { guildId: string; onClose: () => void }) => {
  const { sort } = useMemberSearch(guildId);

  return (
    <Menu navId="members-table-sort-menu" aria-label={intl.string(t.SORT)} onClose={onClose} onSelect={undefined}>
      <MenuGroup>
        {ORDERS.map(({ sort: order, label }) => (
          <MenuRadioItem
            key={order}
            id={`members-table-sort-${order}`}
            group="members-table-sort"
            label={intl.string(label)}
            checked={order === (sort ?? MemberSort.NewestInGuild)}
            action={() => void client.memberSearch.setSort(guildId, order)}
          />
        ))}
      </MenuGroup>
    </Menu>
  );
};
