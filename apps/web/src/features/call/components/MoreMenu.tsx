import { ChannelType, isPrivateChannel, STAGE_MODERATOR_PERMISSIONS, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, UserPlusIcon } from 'discord-mana';
import { useCanInviteToVoice } from '@/features/call/hooks/useCanInviteToVoice';
import { useChannelNotificationItem } from '@/features/call/hooks/useChannelNotificationItem';
import { useRegionItem } from '@/features/call/hooks/useRegionItem';
import { useViewItems } from '@/features/call/hooks/useViewItems';
import { renderVoiceSettingsItem } from '@/features/call/lib/renderVoiceSettingsItem';
import { openInvite } from '@/features/invites';
import { openTopic } from '@/features/stages/lib/stageActions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';

interface MoreMenuProps {
  channel: Channel;
  onClose: () => void;
}

/** The rest of what the user can change about a call. */
export const MoreMenu = ({ channel, onClose }: MoreMenuProps) => {
  const { id, guild_id: guildId } = channel;
  const canInvite = useCanInviteToVoice(channel);
  const view = useViewItems(channel);
  const region = useRegionItem(channel);
  const isStage = channel.type === ChannelType.GuildStageVoice;
  const canModerate = usePermissions(id).can(STAGE_MODERATOR_PERMISSIONS);
  const notifications = useChannelNotificationItem(channel);
  const isLive = useClientStore('stageInstances', ({ stageInstances }) => id in stageInstances);

  return (
    <Menu navId="more-settings-context" aria-label={intl.string(t.MORE_SETTINGS)} onClose={onClose}>
      <MenuGroup>
        {canInvite && guildId && !isStage && (
          <MenuItem
            id="invite-friends"
            label={intl.string(t.INVITE_TO_VOICE)}
            icon={UserPlusIcon}
            action={() => openInvite(guildId, id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {isStage && canModerate && (
          <MenuItem
            id="edit-stage"
            label={intl.string(isLive ? t.EDIT_STAGE_SUBTITLE : t.STAGE_CHANNEL_START_TITLE)}
            action={() => openTopic(channel)}
          />
        )}

        {isStage && notifications}
        {!isStage && view.grid}
        {view.ownCamera}
        {!isStage && view.withoutVideo}
        {!isPrivateChannel(channel) && view.toasts}
      </MenuGroup>

      <MenuGroup>
        {renderVoiceSettingsItem()}
        {isPrivateChannel(channel) && !channel.managed && region}
      </MenuGroup>
    </Menu>
  );
};
