import { intl, t } from '@discord/i18n';
import {
  ChatIcon,
  GameControllerIcon,
  GroupIcon,
  Heading,
  ScrollerNone,
  Text,
  type APIProfileApplication,
} from 'discord-mana';
import { ApplicationFlags } from 'discord-api-types/v10';
import styles from './BotDataAccess.module.css';

const HELP_URL = 'https://support.discord.com/hc/articles/7933951485975';

/** What apps have to ask Discord for. Small ones get it without being looked at. */
const KINDS = [
  {
    flags: ApplicationFlags.GatewayMessageContent | ApplicationFlags.GatewayMessageContentLimited,
    Icon: ChatIcon,
    title: t.BOTS_DATA_ACCESS_MESSAGE_CONTENT_HEADER,
    description: t.BOTS_DATA_ACCESS_MESSAGE_CONTENT_BODY,
  },
  {
    flags: ApplicationFlags.GatewayPresence | ApplicationFlags.GatewayPresenceLimited,
    Icon: GameControllerIcon,
    title: t.BOTS_DATA_ACCESS_GUILD_PRESENCES_HEADER,
    description: t.BOTS_DATA_ACCESS_GUILD_PRESENCES_BODY,
  },
  {
    flags: ApplicationFlags.GatewayGuildMembers | ApplicationFlags.GatewayGuildMembersLimited,
    Icon: GroupIcon,
    title: t.BOTS_DATA_ACCESS_GUILD_MEMBERS_HEADER,
    description: t.BOTS_DATA_ACCESS_GUILD_MEMBERS_BODY,
  },
];

/** A tab of an app's profile about what it can read. */
export const BotDataAccess = ({ application }: { application: APIProfileApplication | null | undefined }) => (
  <ScrollerNone className={styles.list}>
    {KINDS.filter(({ flags }) => (application?.flags ?? 0) & flags).map(({ flags, Icon, title, description }) => (
      <div key={flags} className={styles.kind}>
        <div className={styles.icon}>
          <Icon size="custom" width={20} height={20} color="currentColor" />
        </div>

        <div className={styles.text}>
          <Heading variant="body-xs/semibold">{intl.string(title)}</Heading>
          <Text variant="body-sm/normal">{intl.string(description)}</Text>
        </div>
      </div>
    ))}

    <Text variant="body-xs/normal">{intl.format(t.BOTS_DATA_ACCESS_BASELINE, { helpCenterUrl: HELP_URL })}</Text>
  </ScrollerNone>
);
