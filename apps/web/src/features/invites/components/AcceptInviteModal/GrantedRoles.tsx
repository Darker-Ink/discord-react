import type { Invite } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  FocusRing,
  ListNavigatorContainer,
  ListNavigatorProvider,
  RolePill,
  Text,
  useListItem,
  useListNavigator,
  type APIRole,
} from 'discord-mana';
import { useId, type Ref } from 'react';
import styles from './GrantedRoles.module.css';

const RoleItem = ({ role, guildId }: { role: APIRole; guildId: string }) => (
  <FocusRing>
    <div className={styles.item} aria-label={role.name} {...useListItem(role.id)}>
      <RolePill className={styles.role} role={role} guildId={guildId} textVariant="body-xs/medium" />
    </div>
  </FocusRing>
);

/** There's nothing to scroll. */
const stay = () => Promise.resolve();

interface GrantedRolesProps {
  guildId: string;
  roles: NonNullable<Invite['roles']>;
}

/** The roles that people get with an invite, from the highest to the lowest. */
export const GrantedRoles = ({ guildId, roles }: GrantedRolesProps) => {
  const sorted = roles.toSorted((a, b) => b.position - a.position);

  const navigator = useListNavigator({
    id: useId(),
    isEnabled: true,
    wrap: true,
    scrollToStart: stay,
    scrollToEnd: stay,
  });

  return (
    <ListNavigatorProvider navigator={navigator}>
      <div className={styles.roles}>
        <Text variant="body-sm/semibold" color="text-default" className={styles.heading}>
          {intl.string(t.GUILD_PROFILE_ROLES_GRANTED)}
        </Text>

        <ListNavigatorContainer>
          {({ ref, ...listProps }) => (
            <div
              ref={ref as Ref<HTMLDivElement>}
              className={styles.list}
              aria-label={intl.formatToPlainString(t.ROLES_LIST, { numRoles: roles.length })}
              {...listProps}
            >
              {sorted.map((role) => (
                <RoleItem key={role.id} role={role as APIRole} guildId={guildId} />
              ))}
            </div>
          )}
        </ListNavigatorContainer>
      </div>
    </ListNavigatorProvider>
  );
};
