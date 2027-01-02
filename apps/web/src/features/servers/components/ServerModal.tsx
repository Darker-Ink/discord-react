import type { Endpoints } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { Button, Stack, TextButton, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame } from '@/features/modals';
import { useServerForm } from '@/features/servers/hooks/useServerForm';
import { useOtherServers } from '@/features/servers/hooks/useOtherServers';
import { logInTo } from '@/features/servers/lib/addingAccount';
import { FoundServer } from './FoundServer';

const FIELDS: { name: keyof Endpoints; label: PlainMessage; example: string; isOptional?: boolean }[] = [
  { name: 'api', label: t.SERVER_FIELD_API, example: 'https://api.example.com' },
  { name: 'gateway', label: t.SERVER_FIELD_GATEWAY, example: 'wss://gateway.example.com' },
  { name: 'cdn', label: t.SERVER_FIELD_CDN, example: 'https://cdn.example.com' },
  { name: 'mediaProxy', label: t.SERVER_FIELD_MEDIA, example: 'https://media.example.com', isOptional: true },
];

/** Picks where to log in. */
export const ServerModal = (props: ModalRenderProps) => {
  const otherServers = useOtherServers();
  const { form, address, found, isByHand, endpoints, canSubmit, ...change } = useServerForm();

  return (
    <FormModalFrame
      {...props}
      size="sm"
      title={intl.string(t.SERVER_TITLE)}
      subtitle={intl.string(t.SERVER_SUBTITLE)}
      form={form}
      noValidate
      submitText={
        isByHand || !found
          ? intl.string(isByHand ? t.SERVER_SWITCH : t.SERVER_CHECK)
          : intl.formatToPlainString(t.SERVER_SWITCH_TO, { name: found.name })
      }
      canSubmit={canSubmit}
    >
      <Stack gap={16}>
        {otherServers.map((server) => (
          <Button
            key={server?.endpoints.api ?? 'discord'}
            variant="secondary"
            fullWidth
            text={
              server
                ? intl.formatToPlainString(t.SERVER_SWITCH_TO, { name: server.name })
                : intl.string(t.SERVER_USE_DISCORD)
            }
            onClick={() => void logInTo(server)}
          />
        ))}

        {isByHand ? (
          FIELDS.map(({ name, label, example, isOptional }) => (
            <TextInput
              key={name}
              label={intl.string(label)}
              placeholder={example}
              required={!isOptional}
              spellCheck={false}
              autoComplete="off"
              value={endpoints[name]}
              error={name === 'api' ? form.fieldErrors.endpoints : undefined}
              onChange={(value) => change.setEndpoint(name, value)}
            />
          ))
        ) : (
          <TextInput
            label={intl.string(t.SERVER_FIELD_ADDRESS)}
            placeholder="chat.example.com"
            autoFocus
            spellCheck={false}
            autoComplete="off"
            value={address}
            error={form.fieldErrors.address}
            onChange={change.setAddress}
          />
        )}

        {!isByHand && found && <FoundServer server={found} />}

        <TextButton
          text={intl.string(isByHand ? t.SERVER_BY_ADDRESS : t.SERVER_BY_HAND)}
          textVariant="body-sm/medium"
          onClick={change.toggleByHand}
        />
      </Stack>
    </FormModalFrame>
  );
};
