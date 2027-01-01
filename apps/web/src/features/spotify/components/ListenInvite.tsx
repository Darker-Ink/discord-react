import {
  findSpotifyActivity,
  getSnowflakeTime,
  HOUR,
  isSpotifyParty,
  MessageActivityType,
  type Activity,
  type Message,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getDefaultActivityAssetURL, SpotifyLogoIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { useSpotifyViewer } from '@/features/spotify/hooks/useSpotifyViewer';
import { describeUnavailable, getJoinLabel } from '@/features/spotify/lib/describeListening';
import { getListening } from '@/features/spotify/lib/getListening';
import { openTrack } from '@/features/spotify/lib/openOnSpotify';
import { listenAlong } from '@/features/spotify/lib/playing';
import { useNow } from '@/shared/hooks/useNow';
import { usePresence } from '@/shared/hooks/usePresence';
import { InviteCard } from './InviteCard';
import { InviteDetails } from './InviteDetails';

const NAME = 'Spotify';
const LIFETIME = 2 * HOUR;
const IMAGE_SIZE = 160;
const LOGO_SIZE = 64;

interface OpenInviteProps {
  userId: string;
  activity: Activity;
  header: string;
}

const OpenInvite = ({ userId, activity, header }: OpenInviteProps) => {
  const viewer = useSpotifyViewer();
  const [isLoading, setLoading] = useState(false);
  const { isSelf, isAlong, isUnavailable } = getListening(viewer, userId, activity);
  const { details: track, state: artist, assets } = activity;

  const join = async () => {
    setLoading(true);
    await listenAlong(userId, activity);
    setLoading(false);
  };

  const imageUrl =
    assets?.large_image &&
    getDefaultActivityAssetURL({ applicationId: null, asset: assets.large_image, size: [IMAGE_SIZE, IMAGE_SIZE] });

  return (
    <InviteCard
      header={header}
      title={
        track && artist ? intl.formatToPlainString(t.USER_ACTIVITY_LISTENING_TRACK_BY_ARTIST, { track, artist }) : NAME
      }
      imageUrl={imageUrl}
      details={<InviteDetails activity={activity} />}
      onClick={() => openTrack(activity)}
      action={
        isAlong
          ? undefined
          : {
              label: getJoinLabel(viewer.hasAccount),
              isDisabled: isSelf || isUnavailable,
              disabledReason: isUnavailable ? describeUnavailable() : undefined,
              isLoading,
              onClick: () => void join(),
            }
      }
    />
  );
};

/** Under a message that asks people to listen along. It's over when its writer plays nothing anymore. */
export const ListenInvite = ({ message }: { message: Message }) => {
  const { activity: invite, author } = message;
  const isListening = invite?.type === MessageActivityType.Listen && isSpotifyParty(invite.party_id);
  const endsAt = getSnowflakeTime(message.id) + LIFETIME;
  const isOld = useNow(endsAt) >= endsAt;
  const activities = usePresence(author.id)?.activities as Activity[] | undefined;

  if (!isListening) {
    return null;
  }

  const activity = findSpotifyActivity(activities);

  const header = intl.formatToPlainString(t.INVITE_EMBED_INVITE_TO_LISTEN, { name: NAME });

  return activity && !isOld && activity.party?.id === invite.party_id ? (
    <OpenInvite userId={author.id} activity={activity} header={header} />
  ) : (
    <InviteCard
      header={header}
      title={NAME}
      logo={<SpotifyLogoIcon width={LOGO_SIZE} height={LOGO_SIZE} />}
      details={
        <Text variant="body-xs/medium" color="none" lineClamp={1}>
          {intl.string(t.INVITE_EMBED_LISTEN_HAS_ENDED)}
        </Text>
      }
    />
  );
};
