import type { Message } from '@discord/core';
import { GameControllerIcon, Text } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import styles from './LobbyName.module.css';

const ICON_SIZE = 16;

/** What someone is called in the game that the channel is linked to. */
export const LobbyName = ({ message }: { message: Message }) => {
  const appId = useChannel(message.channel_id)?.linked_lobby?.application_id;
  const name = message.lobby_member?.additional_name;
  const isShown = Boolean(appId && name);
  const app = useClientStore('widgetConfigs', ({ applications }) => applications[appId ?? '']);

  useEffect(() => {
    if (appId && isShown) {
      void client.applications.ensure([appId]);
    }
  }, [appId, isShown]);

  if (!isShown) {
    return null;
  }

  return (
    <span className={styles.name}>
      <Text tag="span" variant="body-xs/semibold" color="text-default" lineClamp={1} className={styles.content}>
        {app?.icon ? (
          <img
            className={styles.icon}
            src={getAppIconURL(app, ICON_SIZE)}
            alt=""
            width={ICON_SIZE}
            height={ICON_SIZE}
          />
        ) : (
          <GameControllerIcon size="custom" width={ICON_SIZE} height={ICON_SIZE} className={styles.icon} />
        )}

        <span>{name}</span>
      </Text>
    </span>
  );
};
