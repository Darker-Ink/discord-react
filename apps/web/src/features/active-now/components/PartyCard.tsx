import { Clickable, Popout } from 'discord-mana';
import { useRef } from 'react';
import type { Party } from '@/features/active-now/lib/parties';
import { GameSection } from './GameSection';
import styles from './PartyCard.module.css';
import { PartyHeader } from './PartyHeader';
import { PartyMenu } from './PartyMenu';
import { StreamSection } from './StreamSection';
import { VoiceSection } from './VoiceSection';

export const PartyCard = ({ party }: { party: Party }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { voice, streamers, games, users } = party;

  return (
    <Popout
      targetElementRef={cardRef}
      position="left"
      spacing={8}
      renderPopout={({ closePopout }) => <PartyMenu party={party} onClose={closePopout} />}
    >
      {(popoutProps) => (
        <Clickable {...popoutProps} innerRef={cardRef} className={styles.card} aria-haspopup="menu">
          <PartyHeader party={party} />
          {voice && <VoiceSection voice={voice} />}
          {voice && streamers.map((user) => <StreamSection key={user.id} user={user} voice={voice} />)}

          {games.map((game) => (
            <GameSection key={game.user.id} game={game} isShared={users.length > 1} />
          ))}
        </Clickable>
      )}
    </Popout>
  );
};
