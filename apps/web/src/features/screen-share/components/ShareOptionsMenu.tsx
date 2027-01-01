import { getStreamQuality, getUserSetting, StreamPreset } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem, MenuRadioItem, MenuSeparator } from 'discord-mana';
import { useQualityItems } from '@/features/screen-share/hooks/useQualityItems';
import { useStreamer } from '@/features/screen-share/hooks/useStreamer';
import { useStreamSettings } from '@/features/screen-share/hooks/useStreamSettings';
import { getPresetDetails, getPresetName } from '@/features/screen-share/lib/qualityText';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Discord only tells everyone in servers that aren't large. */
const MAX_NOTIFIED_MEMBERS = 50;
const MIN_NOTIFIED_MEMBERS = 31;

const MIN_HEIGHT = 720;

interface ShareOptionsMenuProps {
  /** Whether it's a camera or capture card, which doesn't show text. */
  isDevice: boolean;

  /** The microphone that goes with a capture card. */
  microphoneId: string | null;

  onMicrophoneChange: (id: string) => void;
  onClose: () => void;
}

/** How the screen will be shared. */
export const ShareOptionsMenu = ({ isDevice, microphoneId, onMicrophoneChange, onClose }: ShareOptionsMenuProps) => {
  const settings = useStreamSettings();
  const streamer = useStreamer();
  const { heights, frameRates } = useQualityItems(MIN_HEIGHT);
  const presets = [StreamPreset.Video, ...(isDevice ? [] : [StreamPreset.Documents]), StreamPreset.Custom];
  const microphones = useClientStore('voiceSettings', ({ devices }) => devices.filter(({ kind }) => kind === 'input'));

  const isPreviewHidden = useClientStore('userSettings', (state) => {
    return getUserSetting(state.settings, 'disableStreamPreviews');
  });

  const isNotifying = useClientStore('userSettings', (state) => {
    return getUserSetting(state.settings, 'streamNotificationsEnabled');
  });

  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[streamer.guild?.id ?? '']?.total);

  const canNotify =
    memberCount === undefined || (memberCount >= MIN_NOTIFIED_MEMBERS && memberCount <= MAX_NOTIFIED_MEMBERS);

  return (
    <Menu navId="stream-options" aria-label={intl.string(t.OPTIONS)} onClose={onClose} onSelect={undefined}>
      <MenuGroup label={intl.string(t.GO_LIVE_MODAL_MENU_STREAM_MODE)}>
        {presets.map((preset) => (
          <MenuRadioItem
            key={preset}
            id={`stream-preset-${preset}`}
            group="preset"
            label={getPresetName(preset)}
            subtext={getPresetDetails(preset, getStreamQuality({ ...settings, preset }, streamer))}
            checked={settings.preset === preset}
            action={() => client.streams.setSettings({ preset })}
          />
        ))}
      </MenuGroup>

      {settings.preset === StreamPreset.Custom && (
        <>
          <MenuSeparator />

          <MenuItem id="resolution" label={intl.string(t.GO_LIVE_MODAL_SETTINGS_SCREEN_RESOLUTION)}>
            {heights}
          </MenuItem>

          <MenuItem id="frame-rate" label={intl.string(t.SCREENSHARE_FRAME_RATE)}>
            {frameRates}
          </MenuItem>
        </>
      )}

      <MenuSeparator />

      <MenuCheckboxItem
        id="stream-option-mute"
        label={intl.string(t.STREAM_MUTE_STREAM_AUDIO)}
        checked={!settings.hasSound}
        action={() => client.streams.setSettings({ hasSound: !settings.hasSound })}
      />

      {isDevice && (
        <MenuItem
          id="device-audio-input"
          label={intl.string(t.GO_LIVE_MODAL_MENU_AUDIO_DEVICE)}
          subtext={microphones.find(({ id }) => id === microphoneId)?.name}
          subtextLineClamp={1}
        >
          {microphones.map(({ id, name }) => (
            <MenuRadioItem
              key={id}
              id={`device-audio-input-${id}`}
              group="device-audio-input"
              label={name}
              checked={id === microphoneId}
              action={() => onMicrophoneChange(id)}
            />
          ))}
        </MenuItem>
      )}

      <MenuItem id="advanced-items" label={intl.string(t.GO_LIVE_MODAL_ADVANCED_SETTINGS)}>
        <MenuCheckboxItem
          id="stream-option-share-preview"
          label={intl.string(t.GO_LIVE_HIDE_STREAM_PREVIEW)}
          checked={isPreviewHidden}
          action={() => client.settings.set('disableStreamPreviews', !isPreviewHidden)}
        />

        {canNotify && (
          <MenuCheckboxItem
            id="stream-option-notify"
            label={intl.string(t.GO_LIVE_NOTIFY_FRIENDS_IN_SERVER)}
            checked={isNotifying}
            action={() => client.settings.set('streamNotificationsEnabled', !isNotifying)}
          />
        )}
      </MenuItem>
    </Menu>
  );
};
