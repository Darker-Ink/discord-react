import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Divider, EveryoneRoleRow, Heading, Text } from 'discord-mana';
import { getArtworkURL } from '@/shared/lib/cdn';
import styles from './NoRoles.module.css';

const ILLUSTRATION = getArtworkURL('b79820f6ba221c996b84565cae31b15b94dc23c5449e50f978369d2d82ac6355');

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
      <img src={ILLUSTRATION} alt="" width={288} height={192} className={styles.illustration} />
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
