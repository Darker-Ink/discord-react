import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Divider, EveryoneRoleRow, Heading, Text } from 'discord-mana';
import roleCards from '@/features/server-settings/assets/role-cards.svg';
import styles from './NoRoles.module.css';

interface NoRolesProps {
  guild: Guild;
  onOpenEveryone: () => void;
  isCreating: boolean;
  onCreate: () => void;
}

/** For a server that only has @everyone. */
export const NoRoles = ({ guild, onOpenEveryone, isCreating, onCreate }: NoRolesProps) => (
  <div className={styles.page}>
    <Heading variant="heading-lg/semibold">{intl.string(t.ROLES)}</Heading>

    <div className={styles.intro}>
      <img src={roleCards} alt="" width={288} height={192} className={styles.illustration} />
      <Heading variant="heading-xl/semibold">{intl.string(t.ROLE_OVERVIEW_EMPTY_SUBHEADER)}</Heading>

      <Text variant="body-md/normal" color="text-default" className={styles.description}>
        {intl.string(t.ROLE_OVERVIEW_DESCRIPTION)}
      </Text>

      <Button text={intl.string(t.ROLE_CREATE_CTA)} loading={isCreating} onClick={onCreate} />
    </div>

    <Divider className={styles.divider} />
    <EveryoneRoleRow role={guild.roles[guild.id]!} onClick={onOpenEveryone} />
  </div>
);
