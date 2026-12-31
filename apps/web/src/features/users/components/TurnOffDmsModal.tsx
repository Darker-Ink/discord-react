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
    showToast({ text: 'Settings changed', variant: 'success' });
  };

  return (
    <FormModal
      {...props}
      title="Turn off direct messages from this server?"
      subtitle={
        <>
          You've turned down a couple message requests from <strong>{guild.name}</strong>. If you turn these off, you
          won't receive DMs from people in this server unless you're friends.
        </>
      }
      cancelText="No, keep them on"
      submitText="Yes, turn them off"
      onSubmit={turnOff}
    >
      <Stack gap={8}>
        <Text variant="body-md/medium" color="text-muted">
          This change affects
        </Text>

        <div className={styles.guild}>
          <GuildIcon guild={guild} size={GuildIcon.Sizes.SMALL} />
          <Text variant="body-md/semibold">{guild.name}</Text>
        </div>
      </Stack>
    </FormModal>
  );
};
