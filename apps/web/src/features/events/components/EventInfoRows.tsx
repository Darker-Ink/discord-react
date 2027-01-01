import { intl, t } from '@discord/i18n';
import {
  Avatar,
  Clickable,
  createResolver,
  getDefaultAvatarURL,
  getMessageAuthor,
  GroupIcon,
  GuildBadge,
  GuildIcon,
  GuildIconSizes,
  HiddenVisually,
  LocationIcon,
  Markdown,
  NameWithRole,
  Text,
} from 'discord-mana';
import { joinEvent, openEventServer } from '@/features/events/lib/joinEvent';
import type { EventDetails, ScheduledEvent } from '@/features/events/lib/types';
import { openFullProfile } from '@/features/user-profile';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useGuild, useMember } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { getBadgeGuild } from '@/shared/lib/getBadgeGuild';
import type { Person } from '@/shared/lib/names';
import styles from './EventInfoRows.module.css';

/** A community or a boosted server has no badge here. */
const BADGE_FEATURES = ['INTERNAL_EMPLOYEE_ONLY', 'VERIFIED', 'PARTNERED', 'HUB'];

const ICON_SIZE = { size: 'custom', width: 20, height: 20, color: 'currentColor' } as const;

interface ServerRowProps {
  event: ScheduledEvent;
  guild: EventDetails['guild'];
  onClose: () => void;
}

/** A click goes to the server, when the user is in it. */
export const ServerRow = ({ event, guild, onClose }: ServerRowProps) => {
  const joinedGuild = useGuild(guild.id);
  const hasBadge = joinedGuild?.features.some((feature) => BADGE_FEATURES.includes(feature));

  const content = (
    <>
      <HiddenVisually>{intl.string(t.SERVER)}</HiddenVisually>
      <GuildIcon className={styles.guildIcon} guild={guild} size={GuildIconSizes.MINI} active aria-hidden />

      {joinedGuild && hasBadge && (
        <GuildBadge guild={getBadgeGuild(joinedGuild)} tooltipColor="primary" tooltipPosition="top" size={16} />
      )}

      <Text className={styles.serverName} variant="body-sm/normal">
        {guild.name}
      </Text>
    </>
  );

  if (!joinedGuild) {
    return <div className={styles.row}>{content}</div>;
  }

  const openServer = () => {
    openEventServer(event);
    onClose();
  };

  return (
    <div className={styles.row}>
      <Clickable className={styles.server} role="link" onClick={openServer}>
        {content}
      </Clickable>
    </div>
  );
};

interface LocationRowProps extends Pick<EventDetails, 'event' | 'channel'> {
  onClose: () => void;
}

/** The channel, which a click joins, or the place when it's not on Discord. */
export const LocationRow = ({ event, channel, onClose }: LocationRowProps) => {
  const label = intl.string(t.GUILD_EVENT_LOCATION_A11Y_LABEL);

  if (!channel) {
    return (
      <div className={styles.row}>
        <Clickable className={styles.place} onClick={() => {}}>
          <LocationIcon {...ICON_SIZE} className={styles.icon} aria-label={label} />

          <Text tag="span" variant="body-sm/normal">
            <Markdown content={event.entity_metadata?.location ?? ''} preset="guildEventLocation" inline />
          </Text>
        </Clickable>
      </div>
    );
  }

  const join = () => {
    joinEvent(event);
    onClose();
  };

  return (
    <div className={styles.row}>
      <Clickable className={styles.channel} onClick={join}>
        <ChannelIcon {...ICON_SIZE} className={styles.icon} channel={channel} aria-label={label} />
        <Text variant="body-sm/normal">{channel.name}</Text>
      </Clickable>
    </div>
  );
};

export const InterestedRow = ({ count, onClick }: { count: number; onClick: () => void }) => (
  <div className={styles.row}>
    <GroupIcon {...ICON_SIZE} className={styles.icon} aria-label={intl.string(t.MEMBERS)} />

    <Clickable className={styles.link} onClick={onClick}>
      <Text variant="body-sm/normal">{intl.format(t.GUILD_EVENT_INTERESTED_COUNT, { count })}</Text>
    </Clickable>
  </div>
);

/** A click on their name opens their profile. */
export const CreatorRow = ({ creator, guildId }: { creator: Person; guildId: string }) => {
  const resolver = createResolver(useResolvers(guildId), null);
  const { nick, colorString } = getMessageAuthor(creator, resolver, useMember(guildId, creator.id));

  return (
    <div className={styles.row}>
      <Avatar src={getDefaultAvatarURL(creator, 20)} size="SIZE_20" aria-label={nick} />

      <Text variant="body-sm/normal">
        {intl.format(t.GUILD_EVENT_CREATED_BY_HOOK, {
          usernameHook: (_, key) => (
            <Clickable
              key={key}
              className={styles.link}
              tag="span"
              role="link"
              onClick={() => openFullProfile(creator, guildId)}
            >
              <NameWithRole name={nick} colorString={colorString} />
            </Clickable>
          ),
        })}
      </Text>
    </div>
  );
};
