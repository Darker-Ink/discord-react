import { RecentActivityType, type RecentActivityEntry } from '@discord/core';
import { RecentActivityCard, useProfileAssets, type RecentActivityCardProps } from 'discord-mana';
import { describeEntry } from '@/features/recent-activity/lib/describeEntry';
import { getEntryLinks } from '@/features/recent-activity/lib/entryLinks';
import { getFacts } from '@/features/recent-activity/lib/getFacts';
import { useClientStore } from '@/shared/hooks/useClientStore';

const ICON_SIZE = 160;

const openLink = (link: string | undefined) => link && (() => void window.open(link, '_blank', 'noopener,noreferrer'));

const useImage = (entry: RecentActivityEntry): RecentActivityCardProps['image'] => {
  const assets = useProfileAssets();
  const applicationId = 'application_id' in entry.extra ? entry.extra.application_id : undefined;
  const application = useClientStore('widgetConfigs', ({ applications }) => applications[applicationId ?? '']);

  if (entry.content_type === RecentActivityType.ListenedSession) {
    return { src: entry.extra.entries[0]?.media.image_url };
  }

  if (entry.content_type === RecentActivityType.WatchedMedia && entry.extra.media_assets_large_image) {
    const asset = entry.extra.media_assets_large_image;

    return {
      src: assets.activityAssetURL({ applicationId, asset, size: [ICON_SIZE, ICON_SIZE] }),
      alt: entry.extra.media_title,
    };
  }

  return application?.icon
    ? {
        src: assets.gameAssetURL({
          gameId: application.id,
          media: { type: 'hash', value: application.icon },
          size: ICON_SIZE,
          kind: 'icon',
        }),
      }
    : undefined;
};

interface EntryCardProps extends Pick<RecentActivityCardProps, 'menuItems' | 'className'> {
  entry: RecentActivityEntry;
}

/** One thing that someone did in the last weeks. */
export const EntryCard = ({ entry, ...props }: EntryCardProps) => {
  const links = getEntryLinks(entry);

  return (
    <RecentActivityCard
      {...props}
      {...describeEntry(entry)}
      image={useImage(entry)}
      isPoster={entry.content_type === RecentActivityType.WatchedMedia}
      facts={getFacts(entry)}
      onClickTitle={openLink(links.title) || undefined}
      onClickSubtitle={openLink(links.subtitle) || undefined}
      onClickImage={openLink(links.image) || undefined}
    />
  );
};
