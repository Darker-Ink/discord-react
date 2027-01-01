import { isNewer, type Guild, type UnreadEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { CalendarIcon } from 'discord-mana';
import { useEffect, useMemo, type KeyboardEvent, type MouseEvent } from 'react';
import { EventListItem, getEventFormData, openEvents, useServerEvents } from '@/features/events';
import { useGuild } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { closeInbox } from '@/shared/lib/inbox';
import { CardHeader } from './CardHeader';
import { CollapseButton } from './CollapseButton';
import { Collapsible } from './Collapsible';
import { GuildPicture } from './GuildPicture';
import { MarkReadButton } from './MarkReadButton';
import styles from './UnreadEvents.module.css';

interface EventsProps {
  entry: UnreadEntry;
  guild: Guild;
}

const Events = ({ entry, guild }: EventsProps) => {
  const events = useServerEvents(guild).filter(({ event }) => {
    return isNewer(event.id, entry.lastReadId) && !isNewer(event.id, entry.latestId);
  });

  const formData = useMemo(() => getEventFormData(guild), [guild]);
  const isEmpty = events.length === 0 && !entry.isCollapsed;

  useEffect(() => {
    if (isEmpty) {
      void client.inbox.dropUnread(entry);
    }
  }, [isEmpty, entry]);

  return (
    <div className={styles.events}>
      {events
        .toSorted((a, b) => (isNewer(a.event.id, b.event.id) ? 1 : -1))
        .map((details) => (
          <EventListItem key={details.event.id} details={{ ...formData, ...details }} onActionTaken={closeInbox} />
        ))}
    </div>
  );
};

/** The new events of a server. */
export const UnreadEvents = ({ entry }: { entry: UnreadEntry }) => {
  const { id, isCollapsed, mentionCount } = entry;
  const guild = useGuild(id);
  const toggle = () => client.inbox.toggleUnread(entry);

  const open = ({ shiftKey }: MouseEvent | KeyboardEvent) => {
    openEvents(id);

    if (!shiftKey) {
      closeInbox();
    }
  };

  return (
    guild && (
      <>
        <CardHeader
          itemId={`header-events-${id}`}
          picture={<GuildPicture guild={guild} />}
          icon={<CalendarIcon className={styles.icon} size="xxs" />}
          name={intl.string(t.GUILD_EVENTS)}
          subtitle={guild.name}
          mentionCount={mentionCount}
          buttons={<MarkReadButton entry={entry} />}
          toggle={<CollapseButton isCollapsed={isCollapsed} onClick={toggle} />}
          isCollapsed={isCollapsed}
          onToggle={toggle}
          onOpen={open}
        />

        <Collapsible isCollapsed={isCollapsed}>
          <Events entry={entry} guild={guild} />
        </Collapsible>
      </>
    )
  );
};
