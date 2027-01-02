import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem } from 'discord-mana';
import { setNamesHidden } from './hiddenNames';

/** Only shows the avatars of the people in a voice channel. */
export const renderHideNamesItem = (channelId: string, hasHiddenNames: boolean) => (
  <MenuCheckboxItem
    id="hide-names"
    label={intl.string(t.VOICE_CHANNEL_HIDE_NAMES)}
    checked={hasHiddenNames}
    action={() => setNamesHidden(channelId, !hasHiddenNames)}
  />
);
