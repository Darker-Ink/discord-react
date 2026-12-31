import { Link } from 'wouter';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getChannelPath } from '@/shared/lib/routes';

export const GuildList = () => {
  const guilds = useClientStore('guilds', (state) => Object.values(state.guilds));

  return (
    <nav>
      <Link href={getChannelPath(null)}>DM</Link>

      {guilds.map(({ id, name }) => (
        <Link key={id} href={getChannelPath(id)}>
          {name}
        </Link>
      ))}
    </nav>
  );
};
