import { clsx } from 'clsx';
import { Clickable, GuildProfilePopout, MaximizeIcon, Popout, type APIGuildProfile } from 'discord-mana';
import { useRef } from 'react';
import { useGuildProfile } from '@/features/server-settings/hooks/useGuildProfile';
import { ServerProfileProvider } from './ServerProfileProvider';
import styles from './ServerProfileButton.module.css';

const LoadedProfile = ({ guildId, onClose }: { guildId: string; onClose: () => void }) => {
  const profile = useGuildProfile(guildId);

  return (
    <ServerProfileProvider onClose={onClose}>
      <GuildProfilePopout
        guildId={guildId}
        profile={profile?.error ? { code: 0 } : (profile?.value as APIGuildProfile | undefined)}
        onClose={onClose}
      />
    </ServerProfileProvider>
  );
};

/** Opens what the server says about itself, next to its card. */
export const ServerProfileButton = ({ guildId, className }: { guildId: string; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="left"
      clickTrap
      renderPopout={({ closePopout }) => <LoadedProfile guildId={guildId} onClose={closePopout} />}
    >
      {({ onClick, ...props }) => (
        <Clickable
          {...props}
          innerRef={ref}
          className={clsx(styles.button, className)}
          onClick={(event) => {
            event.stopPropagation();
            onClick?.(event);
          }}
        >
          <MaximizeIcon size="xs" color="currentColor" />
        </Clickable>
      )}
    </Popout>
  );
};
