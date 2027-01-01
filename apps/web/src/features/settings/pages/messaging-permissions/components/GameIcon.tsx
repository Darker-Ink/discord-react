import { getAppIconURL } from '@/shared/lib/cdn';

interface GameIconProps {
  game: { id: string; name: string; icon: string | null };
  size: number;
}

export const GameIcon = ({ game, size }: GameIconProps) => (
  <img src={getAppIconURL(game, 128)} alt={game.name} width={size} height={size} />
);
