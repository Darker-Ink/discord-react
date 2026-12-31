import { GuildIcon, SearchableSelect } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';

export interface ServerOption {
  id: string;
  name: string;
  icon: string | null;

  /** How many more emoji or sounds fit in it. */
  freeSlots?: number;
}

interface ServerSelectProps {
  label: string;
  servers: ServerOption[];
  value: string | null;
  onChange: (guildId: string) => void;
}

/** Selects one of the servers to upload something to. Full ones can't be selected. */
export const ServerSelect = ({ label, servers, value, onChange }: ServerSelectProps) => (
  <SearchableSelect
    label={label}
    required
    selectionMode="single"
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
      leading: <GuildIcon guild={server} size="Mini" />,
      trailing: server.freeSlots === undefined ? undefined : pluralize(server.freeSlots, 'slot'),
      disabled: server.freeSlots === 0,
    }))}
  />
);
