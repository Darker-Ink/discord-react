import type { Guild, GuildCommand } from '@discord/core';
import { isEqual } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandType } from 'discord-api-types/v10';
import { Avatar, InlineNotice, Modal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useSubmit } from '@/features/modals';
import {
  getShared,
  NO_OVERRIDES,
  saveCommandPermissions,
  useCommandPermissions,
} from '@/features/server-settings/pages/integrations/lib/commandPermissions';
import { getCommandName } from '@/features/server-settings/pages/integrations/lib/commandText';
import type { IntegrationApp } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import type { Overrides } from '@/features/server-settings/pages/integrations/lib/overrides';
import { getAppIconURL } from '@/shared/lib/cdn';
import { OverrideSections } from './OverrideSections';

interface CommandPermissionsModalProps extends ModalRenderProps {
  guild: Guild;
  app: IntegrationApp;
  command: GuildCommand;
}

/** Who can use one command. What's set here wins over what's set for the app. */
export const CommandPermissionsModal = ({ guild, app, command, ...props }: CommandPermissionsModalProps) => {
  const state = useCommandPermissions();
  const own = state.ofCommands[command.id] ?? NO_OVERRIDES;
  const [changed, setChanged] = useState<Overrides>();
  const overrides = changed ?? own;
  const hasChanges = !isEqual(overrides, own);
  const description = command.description_localized ?? command.description;

  const { submit, isPending, error } = useSubmit(
    () => saveCommandPermissions(guild.id, app.id, command.id, overrides),
    props.onClose,
  );

  return (
    <Modal
      {...props}
      title={intl.string(t.INTEGRATIONS_APPLICATION_COMMAND_PERMISSIONS_MODIFY)}
      preview={
        <Stack direction="horizontal" align="center" gap={16}>
          <Avatar src={getAppIconURL(app, 40)} size="SIZE_40" aria-hidden />

          <Stack gap={4}>
            <Text variant="body-md/semibold">{getCommandName(command)}</Text>

            {command.type === ApplicationCommandType.ChatInput && description && (
              <Text variant="body-sm/normal" color="text-muted">
                {description}
              </Text>
            )}
          </Stack>
        </Stack>
      }
      actions={[
        { variant: 'secondary', text: intl.string(t.CANCEL), onClick: props.onClose },
        {
          variant: 'primary',
          text: intl.string(t.SAVE),
          disabled: !hasChanges,
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
    >
      <Stack gap={16}>
        {error && <InlineNotice type="critical" role="alert" message={error} />}

        <OverrideSections
          guild={guild}
          shared={getShared(state, guild.id)}
          command={command}
          own={own}
          overrides={overrides}
          onChange={setChanged}
        />
      </Stack>
    </Modal>
  );
};
