import { canShareVideo, ChannelType, type Channel } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useOwnVoiceState } from '@/features/voice/hooks/useOwnVoiceState';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { canUseSoundboard } from '@/features/voice/lib/canUseSoundboard';
import { CameraButton } from './CameraButton';
import styles from './PanelActions.module.css';
import { ScreenShareButton } from './ScreenShareButton';

/** What the user can show or play to the others. Only speakers have it in a stage. */
export const PanelActions = ({ channel }: { channel: Channel }) => {
  const state = useOwnVoiceState();
  const isStage = channel.type === ChannelType.GuildStageVoice;

  // What's allowed comes from these two.
  usePermissions(channel.id);
  useClientStore('guilds', ({ guilds }) => guilds[channel.guild_id ?? '']);

  const canShare = canShareVideo(client.stores, client.permissions, channel);

  if (isStage && (!state || state.suppress || !canShare)) {
    return null;
  }

  return (
    <div className={styles.actions}>
      <CameraButton channel={channel} canShare={canShare} />
      <ScreenShareButton channel={channel} canShare={canShare} />
      {canUseSoundboard(channel) && null}
    </div>
  );
};
