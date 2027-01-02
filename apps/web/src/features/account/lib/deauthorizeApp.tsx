import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Stack } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { NoteBlock } from '@/shared/components/NoteBlock';
import { isConsoleApp, usesSocialLayer } from '@/shared/lib/applications';

interface DeauthorizeProps {
  application: Pick<Application, 'id' | 'name'> & Partial<Application>;
  scopes: string[];
  onConfirm: () => unknown;
}

/** Games where friends and messages are connected with Discord say what stays. */
export const deauthorizeAppConfirm = defineConfirm(({ application, scopes, onConfirm }: DeauthorizeProps) => {
  const applicationName = application.name;
  const isGame = usesSocialLayer(application, scopes);
  const isConsole = isConsoleApp(application.id);

  return {
    title: isGame
      ? intl.formatToPlainString(t.SOCIAL_LAYER_APPLICATION_UNLINK_TITLE, { applicationName })
      : intl.string(t.DEAUTHORIZE_APP),

    subtitle: intl.formatToPlainString(isGame ? t.SOCIAL_LAYER_APPLICATION_UNLINK_BODY : t.DELETE_APP_CONFIRM_MSG_V2, {
      applicationName,
    }),

    size: 'md',
    confirmText: intl.string(t.DEAUTHORIZE),
    onConfirm,

    children: (
      <Stack>
        {isGame && <NoteBlock look="warning">{intl.string(t.SOCIAL_LAYER_APPLICATION_UNLINK_WARNING)}</NoteBlock>}

        {isConsole && (
          <NoteBlock>
            {intl.format(t.AUTHORIZED_APP_IS_CONNECTED_ACCOUNT_DISCONNECT_WARNING, { applicationName })}
          </NoteBlock>
        )}
      </Stack>
    ),
  };
});

/** The shorter question at the start of an app's DM. */
export const removeAppConfirm = defineConfirm(
  ({ application, onConfirm }: Pick<DeauthorizeProps, 'application' | 'onConfirm'>) => ({
    title: intl.string(t.DEAUTHORIZE_APP),
    subtitle: intl.formatToPlainString(t.DELETE_APP_CONFIRM_MSG_V2, { applicationName: application.name }),
    confirmText: intl.string(t.DEAUTHORIZE),
    onConfirm,
  }),
);
