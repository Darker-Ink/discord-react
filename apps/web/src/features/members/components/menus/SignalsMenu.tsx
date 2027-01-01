import type { MemberFilters } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  ChatWarningIcon,
  ChatXIcon,
  ClockWarningIcon,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  type MenuIconComponent,
} from 'discord-mana';
import { client } from '@/shared/lib/client';
import { PersonWarningIcon } from '@/features/members/components/PersonWarningIcon';
import { useMemberSearch } from '@/features/members/hooks/useMemberSearch';

type Signal = 'hasUnusualMessages' | 'isTimedOut' | 'isSuspectedSpammer' | 'isQuarantined';

const SIGNALS: { key: Signal; label: PlainMessage; icon: MenuIconComponent }[] = [
  { key: 'hasUnusualMessages', label: t.MEMBER_SAFETY_UNUSUAL_DM_ACTIVITY, icon: ChatWarningIcon },
  { key: 'isTimedOut', label: t.GUILD_COMMUNICATION_DISABLED_ON_MEMBER, icon: ClockWarningIcon },
  { key: 'isSuspectedSpammer', label: t.MEMBER_SAFETY_UNUSUAL_ACCOUNT_ACTIVITY, icon: PersonWarningIcon },
  { key: 'isQuarantined', label: t.MEMBER_SAFETY_USERNAME_QUARANTINED, icon: ChatXIcon },
];

export const hasSignalFilter = (filters: MemberFilters) => SIGNALS.some(({ key }) => filters[key]);

/** What may be wrong with someone. One of the picked ones is enough. */
export const SignalsMenu = ({ guildId, onClose }: { guildId: string; onClose: () => void }) => {
  const { filters } = useMemberSearch(guildId);

  return (
    <Menu
      navId="member-safety-flags"
      aria-label={intl.string(t.MEMBER_SAFETY_TABLE_FLAGS_POPOUT_TITLE)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {SIGNALS.map(({ key, label, icon }) => (
          <MenuCheckboxItem
            key={key}
            id={`toggle-${key}`}
            label={intl.string(label)}
            leadingAccessory={{ type: 'icon', icon }}
            checked={filters[key]}
            action={() => void client.memberSearch.setFilters(guildId, { [key]: !filters[key] })}
          />
        ))}
      </MenuGroup>
    </Menu>
  );
};
