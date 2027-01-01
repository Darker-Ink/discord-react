import { getSortedRoles, HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AdvancedScrollerThin,
  Avatar,
  Clickable,
  getDefaultAvatarURL,
  getRoleColorString,
  isThemeDark,
  Popout,
  Text,
  useThemeContext,
} from 'discord-mana';
import { useRef } from 'react';
import addDark from '@/features/channel-settings/assets/add-overwrite-dark.svg';
import addLight from '@/features/channel-settings/assets/add-overwrite-light.svg';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useOverwriteMembers } from '@/features/channel-settings/pages/permissions/hooks/useOverwriteMembers';
import { useOverwrites } from '@/features/channel-settings/pages/permissions/hooks/useOverwrites';
import { HelpLink } from '@/shared/components/ExternalLink';
import { RoleColor } from '@/shared/components/RoleColor';
import { VerticalTabs } from '@/shared/components/VerticalTabs';
import { getUserTag } from '@/shared/lib/names';
import { AddOverwrite } from './AddOverwrite';
import styles from './AdvancedPermissions.module.css';
import { OverwriteTab } from './OverwriteTab';

/** The roles and members with permissions of their own. */
export const OverwriteList = () => {
  const { guild } = useOpenChannel();
  const { overwrites, selected } = useOverwrites();
  const members = useOverwriteMembers();
  const headerRef = useRef<HTMLDivElement>(null);
  const isDark = isThemeDark(useThemeContext().theme);
  const title = `${intl.string(t.ROLES)}/${intl.string(t.MEMBERS)}`;

  return (
    <AdvancedScrollerThin className={styles.list} fade>
      <VerticalTabs label={title}>
        <Popout
          targetElementRef={headerRef}
          position="bottom"
          autoInvert={false}
          clickTrap
          renderPopout={({ closePopout }) => <AddOverwrite onClose={closePopout} />}
        >
          {(trigger) => (
            <Clickable {...trigger} innerRef={headerRef} className={styles.add}>
              <Text variant="heading-xs/medium" color="none">
                {title}
              </Text>

              <img src={isDark ? addDark : addLight} alt="" />
            </Clickable>
          )}
        </Popout>

        {getSortedRoles(guild)
          .filter(({ id }) => id in overwrites)
          .map((role) => (
            <OverwriteTab key={role.id} id={role.id} name={role.name} isRole isSelected={role.id === selected.id}>
              {getRoleColorString(role) && <RoleColor guild={guild} role={role} />}
              <span className={styles.name}>{role.name}</span>
            </OverwriteTab>
          ))}

        {members
          .toSorted((a, b) => a.username.toLowerCase().localeCompare(b.username.toLowerCase()))
          .map((person) => (
            <OverwriteTab
              key={person.id}
              id={person.id}
              name={getUserTag(person)}
              isRole={false}
              isSelected={person.id === selected.id}
            >
              <div className={styles.person}>
                <Avatar size="SIZE_20" src={getDefaultAvatarURL(person, 24)} aria-label={person.username} />
                <span className={styles.name}>{getUserTag(person)}</span>
              </div>
            </OverwriteTab>
          ))}

        <div className={styles.separator} />

        <HelpLink article={HelpArticle.Permissions}>
          <Text variant="body-sm/normal" color="text-link">
            {intl.string(t.PERMISSION_HELPDESK)}
          </Text>
        </HelpLink>
      </VerticalTabs>
    </AdvancedScrollerThin>
  );
};
