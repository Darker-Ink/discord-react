import type { RestrictedGuild } from '@discord/core';
import { BlobMask, getGuildIconURL, IconBadge, NavItem } from 'discord-mana';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { guildModals } from '@/features/guilds';
import { ExclamationIcon } from '@/shared/components/ExclamationIcon';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { ListItem } from './ListItem';
import styles from './RestrictedServer.module.css';

/** Twice as big as it's shown. */
const ICON_SIZE = 80;

/** A server that isn't available where the user is. They can only leave it. */
export const RestrictedServer = ({ guild }: { guild: RestrictedGuild }) => {
  const { id, name = '', icon } = guild;
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(id);

  return (
    <ListItem id={id} tooltip={name}>
      <BlobMask lowerBadge={<IconBadge icon={ExclamationIcon} className={styles.badge} disableColor />}>
        <NavItem
          {...hoverProps}
          {...focusProps}
          name={name}
          icon={getGuildIconURL({ id, icon, size: ICON_SIZE })}
          selected={isHovered}
          onClick={() => void guildModals.unavailableGuild.open({ guild: { id, name } })}
        />
      </BlobMask>
    </ListItem>
  );
};
