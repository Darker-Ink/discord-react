import { intl, t } from '@discord/i18n';
import { SearchableSelect } from 'discord-mana';
import { useEffect, useEffectEvent, useState } from 'react';
import { client } from '@/shared/lib/client';
import styles from './WebhookField.module.css';

interface WebhookFieldProps {
  guildId: string;
  channelId: string | null;
  error?: string;
  onChange: (channelId: string | null) => void;
}

interface ChannelOption {
  id: string;
  value: string;
  label: string;
}

const loadOptions = async (guildId: string): Promise<ChannelOption[]> => {
  const channels = await client.applications.getWebhookChannels(guildId);

  return channels
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map(({ id, name }) => ({ id, value: id, label: name }));
};

/** The channel that the app can write to. Use the server's id as the key, because its channels load once. */
export const WebhookField = ({ guildId, channelId, error, onChange }: WebhookFieldProps) => {
  const [options, setOptions] = useState<ChannelOption[]>([]);

  const show = useEffectEvent((loaded: ChannelOption[]) => {
    setOptions(loaded);

    if (channelId && !loaded.some(({ id }) => id === channelId)) {
      onChange(null);
    }
  });

  useEffect(() => {
    let isCurrent = true;

    loadOptions(guildId).then(
      (loaded) => isCurrent && show(loaded),
      () => undefined,
    );

    return () => {
      isCurrent = false;
    };
  }, [guildId]);

  return (
    <div className={styles.field}>
      <SearchableSelect
        label={intl.string(t.OAUTH2_ADD_WEBHOOK_INCOMING)}
        helperText={intl.string(t.SCOPE_WEBHOOK_INCOMING_DESCRIPTION)}
        errorMessage={error}
        selectionMode="single"
        placeholder={intl.string(t.SCOPE_WEBHOOK_INCOMING_CHANNEL_PLACEHOLDER)}
        options={options}
        value={channelId ?? undefined}
        onSelectionChange={(id: string | null | undefined) => onChange(id ?? null)}
      />
    </div>
  );
};
