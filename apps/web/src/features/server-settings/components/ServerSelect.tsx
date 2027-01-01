import { GuildIcon, SearchableSelect } from 'discord-mana';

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
  placeholder?: string;

  /** How many slots are free. */
  formatSlots: (count: number) => string;
}

/** Selects one of the servers to upload something to. Full ones can't be selected. */
export const ServerSelect = ({ label, servers, value, onChange, placeholder, formatSlots }: ServerSelectProps) => (
  <SearchableSelect
    label={label}
    placeholder={placeholder}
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
      trailing: server.freeSlots === undefined ? undefined : formatSlots(server.freeSlots),
      disabled: server.freeSlots === 0,
    }))}
  />
);
