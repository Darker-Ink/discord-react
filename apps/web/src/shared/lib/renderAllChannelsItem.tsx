import { GuildFeature, isOptInEnabled, type Guild, type GuildSettings } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem } from 'discord-mana';
import { toggleAllChannels } from '@/features/channel-browser/lib/everyChannel';

/** Only communities let people pick their channels. */
export const renderAllChannelsItem = ({ id, features }: Guild, settings: GuildSettings | undefined) => {
  return (
    features.includes(GuildFeature.Community) && (
      <MenuCheckboxItem
        id="opt-in"
        label={intl.string(t.GUILD_CHANNEL_OPT_IN)}
        checked={!isOptInEnabled(settings)}
        action={() => toggleAllChannels(id)}
      />
    )
  );
};
