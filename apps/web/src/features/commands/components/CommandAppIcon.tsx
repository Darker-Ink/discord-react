import type { ApplicationCommandSection } from 'discord-mana';
import { Mask, MaskIDs } from 'discord-mana';
import { getCommandIconURL } from '@/features/commands/lib/getCommandIconURL';

interface CommandAppIconProps {
  section: ApplicationCommandSection;
  guildId: string | undefined;
  size: number;
}

/** The round picture of an app, from its bot if it has one. */
export const CommandAppIcon = ({ section, guildId, size }: CommandAppIconProps) => (
  <Mask mask={MaskIDs.AVATAR_DEFAULT} width={size} height={size}>
    <img
      src={section.application && getCommandIconURL(section.application, guildId, size)}
      alt=""
      width={size}
      height={size}
    />
  </Mask>
);
