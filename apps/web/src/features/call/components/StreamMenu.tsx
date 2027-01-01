import { ChannelType, type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem, ScreenXIcon } from 'discord-mana';
import { useViewItems } from '@/features/call/hooks/useViewItems';
import { useOwnStreamItems } from '@/features/screen-share';
import { renderVolumeItem, voiceModals, watchStream } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import { client } from '@/shared/lib/client';
import styles from './TileMenu.module.css';
import { MAX_SLIDER_VOLUME } from '@/shared/lib/volumeScale';

interface StreamMenuProps {
  stream: CallStream;
  channel: Channel;
  onClose: () => void;
}

/** What the user can do with a screen in a call. */
export const StreamMenu = ({ stream, channel, onClose }: StreamMenuProps) => {
  const { id, userId, isOpen } = stream;
  const isOwn = useCurrentUser()?.id === userId;
  const ownItems = useOwnStreamItems();
  const view = useViewItems(channel);
  const { volume, isMuted } = useUserVolume(userId, 'stream');

  const isEncrypted = useClientStore('rtcConnections', ({ streams }) => {
    return Boolean(streams[id]?.encryption?.epochAuthenticator);
  });

  /** On a stage everyone watches. */
  const canStop = channel.type !== ChannelType.GuildStageVoice;

  const renderWatchItem = () => {
    if (!isOpen) {
      return (
        <MenuItem id="watch" label={intl.string(t.WATCH_STREAM)} action={() => void watchStream(channel, userId)} />
      );
    }

    return (
      canStop && (
        <MenuItem
          id="watch"
          label={intl.string(t.STOP_WATCHING)}
          icon={ScreenXIcon}
          action={() => client.streams.stop(id)}
        />
      )
    );
  };

  const privacyItem = isEncrypted && (
    <MenuItem
      id="privacy-code"
      label={intl.string(t.E2EE_VIEW_STREAM_PRIVACY_CODE)}
      action={() => void voiceModals.streamPrivacyCode.open({ streamKey: id })}
    />
  );

  return (
    <Menu
      navId="stream-context"
      className={styles.menu}
      aria-label={intl.string(t.STREAM_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {isOwn ? ownItems : renderWatchItem()}
        {!isOwn && privacyItem}
      </MenuGroup>

      {!isOwn && isOpen && (
        <MenuGroup>
          <MenuCheckboxItem
            id="mute"
            label={intl.string(t.SOUND_MUTE)}
            checked={isMuted}
            action={() => client.voice.setMuted(userId, !isMuted, 'stream')}
          />

          {renderVolumeItem({
            id: 'user-volume',
            label: intl.string(t.STREAM_VOLUME),
            volume,
            max: MAX_SLIDER_VOLUME,
            onChange: (next) => client.voice.setVolume(userId, next, 'stream'),
          })}
        </MenuGroup>
      )}

      <MenuGroup>{view.getPopOutItem(stream)}</MenuGroup>

      {isOwn && (
        <MenuGroup>
          <MenuItem id="more-options" label={intl.string(t.MORE_OPTIONS)}>
            {view.ownStream}
            {view.pausedPreview}
            {privacyItem}
          </MenuItem>
        </MenuGroup>
      )}
    </Menu>
  );
};
