import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Mask, MaskIDs, Stack, Switch } from 'discord-mana';
import type { Ref } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ServerPicture } from '@/features/settings/components/common/ServerPicture';
import styles from './ServerRow.module.css';

const ICON_SIZE = 48;

interface ServerRowProps {
  server: Guild;
  isShared: boolean;
  onChange: (isShared: boolean) => void;

  /** For when it gets the focus after the list grew. */
  ref?: Ref<HTMLLIElement>;
}

export const ServerRow = ({ server, isShared, onChange, ref }: ServerRowProps) => {
  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[server.id]?.total ?? 0);

  return (
    <Stack as="li" ref={ref} tabIndex={ref ? -1 : undefined} direction="horizontal" align="center" gap={16}>
      <div className={styles.icon}>
        <Mask mask={MaskIDs.SQUIRCLE} width={ICON_SIZE} height={ICON_SIZE} className={styles.mask}>
          <ServerPicture server={server} size={ICON_SIZE} />
        </Mask>
      </div>

      <div className={styles.switch}>
        <Switch
          label={server.name}
          description={intl.format(t.ACTIVITY_SHARING_SERVER_MEMBER_COUNT, { count: memberCount })}
          checked={isShared}
          onChange={onChange}
        />
      </div>
    </Stack>
  );
};
