import { GuildIcon, Select } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import type { ServerOption } from '@/features/server-settings/components/ServerSelect';

interface EmojiServerSelectProps {
  servers: ServerOption[];
  value: string | null;
  onChange: (guildId: string) => void;
  errorMessage?: string;
}

/** Selects the server that an emoji goes to. */
export const EmojiServerSelect = ({ servers, value, onChange, errorMessage }: EmojiServerSelectProps) => (
  <Select
    label={intl.string(t.EMOJI_STUDIO_UPLOAD_TO)}
    required
    selectionMode="single"
    placeholder={servers.length > 0 ? intl.string(t.EMOJI_STUDIO_SELECT_SERVER) : intl.string(t.NOT_AVAILABLE)}
    disabled={servers.length === 0}
    errorMessage={errorMessage}
    value={value}
    onSelectionChange={(id: unknown) => {
      if (typeof id === 'string') {
        onChange(id);
      }
    }}
    options={servers.map((server) => ({
      id: server.id,
      value: server.id,
      label: server.name,
      leading: <GuildIcon guild={server} size="Smaller" />,
      trailing: intl.formatToPlainString(t.EMOJI_STUDIO_OPEN_SLOTS, { count: server.freeSlots ?? 0 }),
    }))}
  />
);
