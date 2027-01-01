import { intl, t } from '@discord/i18n';
import { FiltersHorizontalIcon, IconButton, Menu, MenuCheckboxItem, Popout, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { useStore } from 'zustand';
import { mentionFilterStore, toggleMentionFilter } from '@/features/inbox/lib/mentionFilter';
import { getOpenGuildId } from '@/shared/lib/routes';

const FilterMenu = ({ onClose }: { onClose: () => void }) => {
  const { everyone, roles, allServers } = useStore(mentionFilterStore);

  return (
    <Menu navId="mentions-filter" aria-label={intl.string(t.FILTER)} onClose={onClose} onSelect={undefined}>
      <MenuCheckboxItem
        id="everyone"
        label={intl.string(t.RECENT_MENTIONS_FILTER_EVERYONE)}
        checked={everyone}
        action={() => toggleMentionFilter('everyone')}
      />

      <MenuCheckboxItem
        id="roles"
        label={intl.string(t.RECENT_MENTIONS_FILTER_ROLES)}
        checked={roles}
        action={() => toggleMentionFilter('roles')}
      />

      {getOpenGuildId() && (
        <MenuCheckboxItem
          id="all-servers"
          label={intl.string(t.RECENT_MENTIONS_FILTER_ALL_SERVERS)}
          checked={allServers}
          action={() => toggleMentionFilter('allServers')}
        />
      )}
    </Menu>
  );
};

/** Picks which mentions are in the list. */
export const MentionFilterButton = () => {
  const ref = useRef<HTMLButtonElement>(null);
  const label = intl.string(t.FILTER);

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => <FilterMenu onClose={closePopout} />}
    >
      {({ onClick }) => (
        <Tooltip text={label} targetElementRef={ref}>
          <IconButton
            buttonRef={ref}
            variant="secondary"
            size="sm"
            icon={FiltersHorizontalIcon}
            aria-label={label}
            onClick={onClick}
          />
        </Tooltip>
      )}
    </Popout>
  );
};
