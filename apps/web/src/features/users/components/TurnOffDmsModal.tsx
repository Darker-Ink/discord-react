import { intl, t } from '@discord/i18n';
import type { APIGuild } from 'discord-api-types/v10';
import { GuildIcon, Stack, Text, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import styles from './TurnOffDmsModal.module.css';

interface TurnOffDmsModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon'>;

  /** Adds the server to `restricted_guild_ids` in the user's settings. */
  onTurnOff: () => unknown;
}

export const TurnOffDmsModal = ({ guild, onTurnOff, ...props }: TurnOffDmsModalProps) => {
  const turnOff = async () => {
    await onTurnOff();
    showToast({ text: intl.string(t.DM_SETTINGS_UPSELL_SUCCESS_TOAST), variant: 'success' });
  };

  // The modal closes without waiting, and nothing says when it didn't work.
  const submit = () => void turnOff().catch(() => undefined);

  return (
    <FormModal
      {...props}
      title={intl.string(t.DM_SETTINGS_UPSELL_TITLE)}
      subtitle={intl.format(t.DM_SETTINGS_UPSELL_BODY, { guild_name: guild.name })}
      cancelText={intl.string(t.DM_SETTINGS_UPSELL_NO_BUTTON)}
      submitText={intl.string(t.DM_SETTINGS_UPSELL_YES_BUTTON)}
      onSubmit={submit}
    >
      <Stack gap={8}>
        <Text variant="body-md/medium" color="text-muted">
          {intl.string(t.DM_SETTINGS_UPSELL_SUBTITLE)}
        </Text>

        <div className={styles.guild}>
          <GuildIcon guild={guild} size={GuildIcon.Sizes.SMALL} />
          <Text variant="body-md/semibold">{guild.name}</Text>
        </div>
      </Stack>
    </FormModal>
  );
};
