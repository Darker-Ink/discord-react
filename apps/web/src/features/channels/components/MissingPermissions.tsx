import { intl, t } from '@discord-react/intl';
import { ChannelType } from 'discord-api-types/v10';
import { isVocal } from '@/shared/lib/channels';

/** Why someone can't make a channel private: they wouldn't be able to see it themselves. */
export const MissingPermissions = ({ type }: { type: ChannelType }) => {
  if (type === ChannelType.GuildCategory) {
    return intl.format(t.PRIVATE_CATEGORY_CREATION_PERMISSION_MISSING_HINT, {});
  }

  return isVocal(type)
    ? intl.format(t.PRIVATE_VOICE_CHANNEL_CREATION_PERMISSION_MISSING_HINT, {})
    : intl.format(t.PRIVATE_TEXT_CHANNEL_CREATION_PERMISSION_MISSING_HINT, {});
};
