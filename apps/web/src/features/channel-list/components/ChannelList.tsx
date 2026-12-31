import { Link } from 'wouter';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { getChannelPath } from '@/shared/lib/routes';

export const ChannelList = ({ guildId }: { guildId: string }) => {
  const groups = useChannelGroups(guildId);

  return (
    <nav>
      {groups.map(({ category, channels }) => (
        <div key={category?.id ?? null}>
          {category?.name}

          {channels.map(({ id, name }) => (
            <Link key={id} href={getChannelPath(guildId, id)}>
              {name}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
};
