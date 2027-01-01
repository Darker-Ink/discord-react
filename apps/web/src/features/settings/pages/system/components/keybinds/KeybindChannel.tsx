import { intl, t } from '@discord/i18n';
import type { Keybind } from '@discord/settings';
import { Button, Field, Text } from 'discord-mana';
import { QuickSwitcherRow } from '@/features/account';
import { changeKeybind } from '@/features/keybinds';
import { selectVoiceChannel } from '@/features/settings/pages/system/lib/selectVoiceChannel';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import styles from './KeybindChannel.module.css';

const showNothing = () => {};

const SelectedChannel = ({ channelId }: { channelId?: string }) => {
  const channel = useChannel(channelId);
  const category = useChannel(channel?.parent_id);
  const guild = useGuild(channel?.guild_id);

  if (!channel) {
    return (
      <Text variant="body-md/medium" color="text-muted" className={styles.empty}>
        {intl.string(t.USER_SETTINGS_KEYBINDS_NO_VOICE_CHANNEL_SELECTED)}
      </Text>
    );
  }

  return (
    <QuickSwitcherRow
      id={channel.id}
      row={{
        type: 'textChannel',
        id: channel.id,
        channel,
        categoryName: category?.name ?? undefined,
        guildName: guild?.name ?? '',
      }}
      isSelected={false}
      hasSmallServerName
      onHover={showNothing}
      onClick={showNothing}
    />
  );
};

/** Where "Switch To Voice Channel" goes. */
export const KeybindChannel = ({ keybind: { id, channelId } }: { keybind: Keybind }) => {
  const select = () => selectVoiceChannel.open({ onSelect: (next) => changeKeybind(id, { channelId: next }) });

  return (
    <div className={styles.channel}>
      <Field label={intl.string(t.USER_SETTINGS_KEYBIND_SWITCH_SERVER_SETTINGS_SECTION)}>
        <div className={styles.row}>
          <div className={styles.selected}>
            <SelectedChannel channelId={channelId} />
          </div>

          <Button
            variant="primary"
            text={intl.string(t.USER_SETTINGS_KEYBINDS_SELECT_VOICE_CHANNEL)}
            onClick={() => void select()}
          />
        </div>
      </Field>
    </div>
  );
};
