import { intl, t } from '@discord/i18n';
import { InlineNotice } from 'discord-mana';
import { currentServer } from '@/shared/lib/server/currentServer';

/** Who gets what's typed, when it isn't Discord. */
export const ServerLine = () =>
  currentServer && (
    <InlineNotice
      type="info"
      message={intl.formatToPlainString(t.SERVER_LINE, {
        name: currentServer.name,
        host: new URL(currentServer.endpoints.api).host,
      })}
    />
  );
