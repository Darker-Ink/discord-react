import { ChannelType, isInParty, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem, UserPlayIcon } from 'discord-mana';
import { sendListenInvite } from '@/features/spotify/lib/sendListenInvite';
import { usePresence } from '@/shared/hooks/usePresence';
import { getFormattedChannelName } from '@/shared/lib/channelNames';
import { useOwnMusic } from './useOwnMusic';

/** In the + menu of a chat, while the user listens to something that the others there don't. */
export const useListenInviteItem = (channel: Channel) => {
  const music = useOwnMusic();
  const recipientId = channel.type === ChannelType.DM ? channel.recipient_ids?.[0] : undefined;
  const recipient = usePresence(recipientId ?? '');

  return (
    music &&
    !isInParty(recipient?.activities, music.party?.id) && (
      <MenuItem
        id="listen"
        label={intl.formatToPlainString(t.CHAT_ATTACH_INVITE_TO_LISTEN, {
          channel: getFormattedChannelName(channel),
          name: music.name,
        })}
        leadingAccessory={{ type: 'icon', icon: UserPlayIcon }}
        action={() => sendListenInvite(channel.id, music)}
      />
    )
  );
};
