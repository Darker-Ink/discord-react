import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { isPrivateChannel, type ChannelSummary } from '@/shared/lib/channels';
import { DefaultChannelsIntro } from './DefaultChannelsIntro';
import { MakePublicStep } from './MakePublicStep';

interface DefaultChannelsModalProps extends ModalRenderProps {
  /** The server's channels. Only private ones are listed. */
  channels: ChannelSummary[];

  /** Selected from the start. */
  channelId?: string;
}

/** Opens private channels to everyone, so that new members can get them by default. */
export const DefaultChannelsModal = ({ channels, channelId, ...props }: DefaultChannelsModalProps) => {
  const [isReviewing, setReviewing] = useState(false);

  // Kept as it was, because the channels stop being private while they're saved.
  const [privateChannels] = useState(() => channels.filter(isPrivateChannel));

  return isReviewing ? (
    <MakePublicStep {...props} channels={privateChannels} channelId={channelId} />
  ) : (
    <DefaultChannelsIntro {...props} onContinue={() => setReviewing(true)} />
  );
};
