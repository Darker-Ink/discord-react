import type { Channel, SearchPlace } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { IconButton, Menu, MenuGroup, MenuRadioItem, Popout, SettingsIcon } from 'discord-mana';
import { useRef } from 'react';
import { moveSearch } from '@/features/search/lib/searchActions';
import { getSearchPlace } from '@/features/search/lib/searchPlace';
import { client } from '@/shared/lib/client';

/** Whether a DM's field searches only that one, or all of them. */
export const SearchPlaceButton = ({ channel, place }: { channel: Channel; place: SearchPlace }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const isCrossDm = place.type === 'directMessages';

  const pick = (isPicked: boolean) => {
    if (isPicked !== isCrossDm) {
      client.settings.set('isCrossDmSearchEnabled', isPicked);
      moveSearch(place, getSearchPlace(channel, isPicked));
    }
  };

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      animation={Popout.Animation.NONE}
      renderPopout={({ closePopout }) => (
        <Menu navId="search-place" aria-label={intl.string(t.SEARCH_SETTINGS_MENU_A11Y_LABEL)} onClose={closePopout}>
          <MenuGroup label={intl.string(t.SEARCH_ALL_DMS_BY_DEFAULT_ELLIPSIS)}>
            <MenuRadioItem
              id="this"
              group="place"
              label={intl.string(t.SEARCH_THIS_DM)}
              checked={!isCrossDm}
              action={() => {
                closePopout();
                pick(false);
              }}
            />

            <MenuRadioItem
              id="all"
              group="place"
              label={intl.string(t.SEARCH_ALL_DMS)}
              checked={isCrossDm}
              action={() => {
                closePopout();
                pick(true);
              }}
            />
          </MenuGroup>
        </Menu>
      )}
    >
      {(props) => (
        <IconButton
          {...props}
          buttonRef={ref}
          variant="secondary"
          size="sm"
          icon={SettingsIcon}
          aria-label={intl.string(t.SETTINGS)}
        />
      )}
    </Popout>
  );
};
