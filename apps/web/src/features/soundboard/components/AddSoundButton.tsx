import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, PlusSmallIcon, Text, Tooltip } from 'discord-mana';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import styles from './AddSoundButton.module.css';

/** After the sounds of the server, as long as there's room for more. */
export const AddSoundButton = ({ guild }: { guild: Guild }) => {
  const canAdd = useGuildPermissions(guild.id).can(Permissions.CreateGuildExpressions);

  return (
    <Tooltip text={intl.string(t.SOUNDBOARD_SOUND_UPLOAD_BUTTON_DISABLED)} shouldShow={!canAdd}>
      <Clickable
        className={clsx(styles.button, !canAdd && styles.disabled)}
        aria-disabled={!canAdd || undefined}
        onClick={canAdd ? () => void serverSettingsModals.sound.open({ guildId: guild.id }) : undefined}
      >
        <PlusSmallIcon size="sm" color="currentColor" />

        <Text variant="body-xs/semibold" color={canAdd ? 'currentColor' : 'text-muted'}>
          {intl.string(t.SOUNDBOARD_SOUND_ADD_SOUND)}
        </Text>
      </Clickable>
    </Tooltip>
  );
};
