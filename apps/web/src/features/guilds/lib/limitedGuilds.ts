import { client } from '@/shared/lib/client';
import { guildModals } from '@/features/guilds/modals';

/** Explains why something was refused. Whatever asked for it shows its own error too. */
client.subscribe('GUILD_LIMITED', ({ guildId }) => {
  const guild = client.stores.guilds.getState().guilds[guildId ?? ''];

  void guildModals.limitedFeatures.open({ guildName: guild?.name });
});
