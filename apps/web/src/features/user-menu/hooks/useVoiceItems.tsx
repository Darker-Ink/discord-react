import { ChannelType, ME, Permissions, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuItem } from 'discord-mana';
import { renderVolumeItem } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { useIsSelfMuted } from '@/shared/hooks/useIsSelfMuted';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import { client } from '@/shared/lib/client';
import { renderMoveItem } from '@/features/user-menu/lib/renderMoveItem';
import { MAX_SLIDER_VOLUME } from '@/shared/lib/volumeScale';

/** Nothing else on the screen says that it didn't work, and Discord doesn't either. */
const run = (request: Promise<unknown>) => void request.catch(() => undefined);

/**
 * The items for someone in a voice channel or call. `channelId` is where the menu was opened: what only this user hears
 * is changed there, the rest wherever the person is. Menus read their children, so these can't be components.
 */
export const useVoiceItems = (user: User, guildId: string | null, channelId: string | null | undefined) => {
  const { id: userId } = user;
  const state = useClientStore('voiceStates', ({ voiceStates }) => voiceStates[guildId ?? ME]?.[userId]);
  const channel = useChannel(state?.channel_id);
  const own = useClientStore('ownVoice', (voice) => voice);
  const isOwnMuted = useIsSelfMuted();
  const isSelf = useCurrentUser()?.id === userId;
  const { volume, isMuted, isSoundboardMuted } = useUserVolume(userId);
  const isVideoDisabled = useClientStore('callVideos', ({ disabledUserIds }) => disabledUserIds.has(userId));
  const { can } = usePermissions(channel?.id);
  const isEncrypted = useClientStore('rtcConnections', ({ voice }) => (voice?.encryption?.version ?? 0) > 0);

  if (!state || !channel) {
    return {};
  }

  const isStage = channel.type === ChannelType.GuildStageVoice;
  const isInAudience = isStage && state.suppress;
  const isHere = channel.id === channelId;
  const canModerate = guildId !== null && can(Permissions.ViewChannel);

  const ownMute = (
    <MenuCheckboxItem
      key="mute"
      id="mute"
      label={intl.string(t.SOUND_MUTE)}
      checked={isOwnMuted}
      action={client.voice.toggleSelfMute}
    />
  );

  const ownDeafen = (
    <MenuCheckboxItem
      key="deafen"
      id="deafen"
      label={intl.string(t.DEAFEN)}
      checked={own.selfDeaf}
      action={client.voice.toggleSelfDeaf}
    />
  );

  const theirMute = (
    <MenuCheckboxItem
      key="mute"
      id="mute"
      label={intl.string(t.SOUND_MUTE)}
      checked={isMuted}
      action={() => client.voice.setMuted(userId, !isMuted)}
    />
  );

  const theirSound = [
    <MenuCheckboxItem
      key="soundboard-sound-mute"
      id="soundboard-sound-mute"
      label={intl.string(t.MUTE_SOUNDBOARD)}
      checked={isSoundboardMuted}
      action={() => client.voice.setSoundboardMuted(userId, !isSoundboardMuted)}
    />,

    <MenuCheckboxItem
      key="disable-video"
      id="disable-video"
      label={intl.string(t.DISABLE_VIDEO)}
      checked={isVideoDisabled}
      action={() => client.voice.setVideoDisabled(userId, !isVideoDisabled)}
    />,
  ];

  const moderatesStage = isStage && guildId !== null && can(Permissions.MuteMembers);

  return {
    /** Brings someone from the audience on stage. */
    speaker: moderatesStage && isInAudience && (
      <MenuItem
        id="invite-speaker"
        label={intl.string(isSelf ? t.STAGE_CHANNEL_USER_SET_MYSELF_TO_SPEAKER : t.STAGE_CHANNEL_USER_INVITE_TO_SPEAK)}
        action={() =>
          run(
            isSelf
              ? client.stages.speak(guildId, channel.id)
              : client.stages.inviteToSpeak(guildId, channel.id, userId),
          )
        }
      />
    ),

    audience: isStage && guildId !== null && !isInAudience && (isSelf || moderatesStage) && (
      <MenuItem
        id="audience"
        label={intl.string(
          isSelf ? t.STAGE_CHANNEL_USER_MOVE_TO_AUDIENCE : t.STAGE_CHANNEL_USER_MOVE_TO_AUDIENCE_OTHER,
        )}
        action={() =>
          run(
            isSelf
              ? client.stages.moveToAudience(guildId, channel.id)
              : client.stages.setSuppressed(guildId, channel.id, userId, true),
          )
        }
      />
    ),

    volume:
      isHere &&
      !isSelf &&
      renderVolumeItem({
        id: 'user-volume',
        label: intl.string(t.USER_VOLUME),
        volume,
        max: MAX_SLIDER_VOLUME,
        onChange: (next) => client.voice.setVolume(userId, next),
      }),

    mute: isHere && (isSelf ? ownMute : theirMute),

    /** Whether there's a code to compare with them. */
    isVerifiable: isHere && !isSelf && !isStage && isEncrypted && own.channelId === channelId,

    sound: isHere && (isSelf ? ownDeafen : theirSound),
    move: guildId !== null && renderMoveItem(guildId, channel, userId),

    serverMute: canModerate && !isInAudience && can(Permissions.MuteMembers) && (
      <MenuCheckboxItem
        id="voice-mute"
        label={intl.string(t.SERVER_VOICE_MUTE)}
        color="danger"
        checked={state.mute}
        action={() => run(client.voice.setServerMuted(guildId, userId, !state.mute))}
      />
    ),

    serverDeafen: canModerate && !isInAudience && can(Permissions.DeafenMembers) && (
      <MenuCheckboxItem
        id="voice-deafen"
        label={intl.string(t.SERVER_DEAFEN)}
        color="danger"
        checked={state.deaf}
        action={() => run(client.voice.setServerDeafened(guildId, userId, !state.deaf))}
      />
    ),

    disconnect: canModerate && !isSelf && can(Permissions.MoveMembers) && (
      <MenuItem
        id="voice-disconnect"
        label={intl.string(t.DISCONNECT_OTHER)}
        color="danger"
        action={() => run(client.voice.disconnectMember(guildId, userId))}
      />
    ),
  };
};
