import type { ApplicationCommandSectionResult, MenuIconComponent } from 'discord-mana';
import { CommandAppIcon } from '@/features/commands/components/CommandAppIcon';

const ICON_SIZE = 20;

/** What menu items show in front of an app or its commands, by the id of the app. */
export const createAppIcons = (sections: ApplicationCommandSectionResult[], guildId: string | undefined) => {
  return Object.fromEntries(
    sections.map(({ section }) => {
      const AppIcon: MenuIconComponent = ({ className }) => (
        <span className={className}>
          <CommandAppIcon section={section} guildId={guildId} size={ICON_SIZE} />
        </span>
      );

      AppIcon.displayName = `AppIcon(${section.name})`;

      return [section.id, AppIcon];
    }),
  );
};
