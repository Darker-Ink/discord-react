import { ActivityType, isSpotifyActivity, SECOND } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, getDefaultActivityAssetURL } from 'discord-mana';
import type { PartyGame } from '@/features/active-now/lib/parties';
import { useNow } from '@/shared/hooks/useNow';
import { formatClock } from '@/shared/lib/formatDuration';
import { GameIcon } from './GameIcon';
import styles from './GameSection.module.css';
import { PartySection } from './PartySection';

/** The picture of a level or an album, with a small one over its corner. */
const GameImage = ({ activity }: Pick<PartyGame, 'activity'>) => {
  const { assets, application_id: applicationId } = activity;

  const getURL = (asset: string | undefined, size: number) => {
    return asset ? getDefaultActivityAssetURL({ applicationId, asset, size: [size, size] }) : null;
  };

  const large = getURL(assets?.large_image, 160);
  const small = getURL(assets?.small_image, 64);

  if (!large || activity.type === ActivityType.Streaming) {
    return <GameIcon activity={activity} size={32} />;
  }

  return (
    <>
      <img className={styles.large} src={large} alt={assets?.large_text ?? ''} />

      <span className={styles.small}>
        {isSpotifyActivity(activity) ? (
          <GameIcon activity={activity} size={16} />
        ) : (
          small && <img src={small} alt={assets?.small_text ?? ''} />
        )}
      </span>
    </>
  );
};

/** "16:04 elapsed" */
const ElapsedLine = ({ startedAt }: { startedAt: number }) => {
  const seconds = Math.max(0, Math.floor((useNow() - startedAt) / SECOND));

  return intl.format(t.USER_ACTIVITY_TIMESTAMP_START, { duration: formatClock(seconds) });
};

interface GameSectionProps {
  game: PartyGame;

  /** Whether others are in the party, so it says who plays. */
  isShared: boolean;
}

/** What someone plays, hears or streams, as their game describes it. */
export const GameSection = ({ game: { activity, userIds, startedAt }, isShared }: GameSectionProps) => {
  const { name, details, state, url, assets, type } = activity;
  const people = isShared ? userIds : [];

  if (type === ActivityType.Streaming) {
    const preview =
      assets?.large_image &&
      getDefaultActivityAssetURL({ applicationId: null, asset: assets.large_image, size: [900, 500] });

    return (
      <PartySection image={<GameImage activity={activity} />} title={name} lines={[details]} userIds={people}>
        {preview && url && (
          <Clickable
            tag="a"
            role="link"
            className={styles.preview}
            href={url}
            target="_blank"
            rel="noreferrer noopener"
          >
            <img src={preview} alt={assets?.large_text ?? ''} />
          </Clickable>
        )}
      </PartySection>
    );
  }

  // The game says nothing about it.
  if (!details && !state && !assets) {
    return (
      <PartySection
        image={<GameImage activity={activity} />}
        title={name}
        lines={[intl.format(t.ACTIVITY_FEED_SINGLE_MEMBER_LIST_HEADER, { memberCount: userIds.length })]}
        userIds={userIds}
      />
    );
  }

  // Games say when they began, and songs don't need it.
  const hasTime = !isSpotifyActivity(activity) && activity.timestamps?.start !== undefined;

  return (
    <PartySection
      image={<GameImage activity={activity} />}
      title={details || name}
      lines={[state, hasTime && <ElapsedLine key="time" startedAt={startedAt} />]}
      userIds={people}
    />
  );
};
