import { useClientStore } from '@/shared/hooks/useClientStore';
import { RestrictedServer } from './RestrictedServer';

export const RestrictedServers = () => {
  const restricted = useClientStore('guilds', (state) => state.restricted);

  return Object.values(restricted).map((guild) => <RestrictedServer key={guild.id} guild={guild} />);
};
