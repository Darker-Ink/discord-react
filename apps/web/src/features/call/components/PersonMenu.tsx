import type { Channel, User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatIcon, Menu, MenuGroup, MenuItem, UserIcon } from 'discord-mana';
import { useViewItems } from '@/features/call/hooks/useViewItems';
import { renderVoiceSettingsItem } from '@/features/call/lib/renderVoiceSettingsItem';
import { openConversation } from '@/features/dms';
import { useModerationItems, useRelationshipItems, useVoiceItems } from '@/features/user-menu';
import { openFullProfile } from '@/features/user-profile';
import { renderVerificationItem } from '@/features/voice';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './TileMenu.module.css';

interface PersonMenuProps {
  user: User;
  channel: Channel;
  onClose: () => void;
}

/** From the button in someone's tile. It has what's about the call, and the rest one step further. */
export const PersonMenu = ({ user, channel, onClose }: PersonMenuProps) => {
  const guildId = channel.guild_id ?? null;
  const isSelf = useCurrentUser()?.id === user.id;
  const voice = useVoiceItems(user, guildId, channel.id);
  const relationship = useRelationshipItems(user);
  const moderation = useModerationItems(user, guildId ?? '');
  const view = useViewItems(channel);
  const copyId = useCopyIdItem(intl.string(t.COPY_ID_USER), user.id);

  return (
    <Menu
      navId="user-context"
      className={styles.menu}
      aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {voice.speaker}
        {voice.audience}
      </MenuGroup>

      <MenuGroup>
        <MenuItem
          id="user-profile"
          label={intl.string(t.VIEW_PROFILE)}
          icon={UserIcon}
          action={() => openFullProfile(user, guildId)}
        />

        {!isSelf && (
          <MenuItem
            id="message-user"
            label={intl.string(t.USER_POPOUT_MESSAGE)}
            icon={ChatIcon}
            action={() => void openConversation(user.id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {voice.volume}
        {voice.mute}
        {voice.sound}
        {isSelf && view.ownCamera}
        {isSelf && view.cameraPreview}
        {isSelf && renderVoiceSettingsItem()}
      </MenuGroup>

      {isSelf ? (
        <MenuGroup>{copyId}</MenuGroup>
      ) : (
        <MenuGroup>
          <MenuItem id="more-options" label={intl.string(t.MORE_OPTIONS)}>
            <MenuGroup>
              {relationship.ignore}
              {relationship.block}
            </MenuGroup>

            <MenuGroup>
              {moderation.modView}
              {voice.serverMute}
              {voice.serverDeafen}
              {voice.disconnect}
              {moderation.verify}
              {moderation.timeout}
              {moderation.kick}
              {moderation.ban}
            </MenuGroup>

            <MenuGroup>
              {voice.isVerifiable && renderVerificationItem(user, { hasIcon: true })}
              {copyId}
            </MenuGroup>
          </MenuItem>
        </MenuGroup>
      )}
    </Menu>
  );
};
