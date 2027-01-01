import type { SearchPart, SearchPlace } from '@discord/core';
import { AvatarSizes, Text } from 'discord-mana';
import clsx from 'clsx';
import { isUnfinished, readSearch } from '@/features/search/lib/readSearch';
import { useChannel, useUser } from '@/shared/hooks/useEntities';
import { SearchChannelIcon } from './SearchChannel';
import { SearchAvatar } from './SearchPerson';
import { getSearchName } from '@/features/search/lib/searchableChannels';
import styles from './SearchPreview.module.css';

interface AnswerProps {
  text: string;
  place: SearchPlace;
}

const Answer = ({ children, isJoined }: { children: React.ReactNode; isJoined?: boolean }) => (
  <span className={clsx(styles.answer, isJoined && styles.joined)}>{children}</span>
);

const AnswerText = ({ children }: { children: string }) => (
  <Text variant="body-sm/semibold" color="text-strong">
    {children}
  </Text>
);

const PersonAnswer = ({ text, userId, place }: AnswerProps & { userId: string | undefined }) => {
  const user = useUser(userId);

  return (
    <Answer>
      {user && (
        <SearchAvatar user={user} guildId={place.type === 'guild' ? place.id : null} size={AvatarSizes.SIZE_16} />
      )}

      <AnswerText>{user?.username ?? text}</AnswerText>
    </Answer>
  );
};

const ChannelAnswer = ({ text, channelId }: { text: string; channelId: string | undefined }) => {
  const channel = useChannel(channelId);

  return (
    <Answer isJoined={channel !== undefined}>
      {channel && <SearchChannelIcon channel={channel} size="xs" className={styles.icon} />}
      <AnswerText>{channel ? getSearchName(channel) : text}</AnswerText>
    </Answer>
  );
};

interface PreviewPartProps {
  part: SearchPart;
  previous: SearchPart | undefined;
  isPlain: boolean;
  place: SearchPlace;
}

const PreviewPart = ({ part, previous, isPlain, place }: PreviewPartProps) => {
  const { kind, word, text } = part;

  if (kind === 'text' || isPlain) {
    return (
      <span className={styles.text}>
        <AnswerText>{text}</AnswerText>
      </span>
    );
  }

  if (kind === 'name') {
    return (
      <span className={styles.name}>
        <AnswerText>{text}</AnswerText>
      </span>
    );
  }

  const { filters } = readSearch(`${previous?.text ?? ''}${text}`, place);

  if (word === 'from' || word === 'mentions') {
    return <PersonAnswer text={text} userId={filters.authorIds?.[0] ?? filters.mentionIds?.[0]} place={place} />;
  }

  if (word === 'in') {
    return <ChannelAnswer text={text} channelId={filters.channelIds?.[0]} />;
  }

  return (
    <Answer>
      <AnswerText>{text}</AnswerText>
    </Answer>
  );
};

/** A search on one line, with its filters as tags. */
export const SearchPreview = ({ text, place }: { text: string; place: SearchPlace }) => {
  const { parts } = readSearch(text, place);

  return (
    <span className={styles.preview}>
      {parts.map((part, index) =>
        part.text.trim() === '' ? null : (
          <PreviewPart
            key={part.start}
            part={part}
            previous={parts[index - 1]}
            isPlain={isUnfinished(parts, index)}
            place={place}
          />
        ),
      )}
    </span>
  );
};
