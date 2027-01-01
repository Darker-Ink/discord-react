import { isCategory, isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { TrashIcon } from 'discord-mana';
import { openDeleteChannel } from '@/features/channels';
import type { LayerPageGroup } from '@/features/settings';
import { ChannelTitle } from '@/features/channel-settings/components/window/ChannelTitle';
import { CHANNEL_PAGE_KEYS, CHANNEL_PAGES, canOpenChannelPage } from '@/features/channel-settings/lib/pageList';
import { CHANNEL_PAGE_CONTENTS } from '@/features/channel-settings/lib/pages';
import { useIsPost } from '@/shared/hooks/useIsPost';
import type { ChannelAccess } from './useChannelAccess';

const useDeleteLabel = (channel: Channel) => {
  const isPost = useIsPost(channel);

  if (isCategory(channel)) {
    return t.DELETE_CATEGORY;
  }

  if (isThread(channel)) {
    return isPost ? t.DELETE_FORUM_POST : t.DELETE_THREAD;
  }

  return t.DELETE_CHANNEL;
};

/** The pages that the user can open. */
export const useChannelPages = (channel: Channel, parent: Channel | undefined, access: ChannelAccess) => {
  const deleteLabel = useDeleteLabel(channel);

  const pages = CHANNEL_PAGE_KEYS.flatMap((key) => {
    const content = CHANNEL_PAGE_CONTENTS[key];
    const { label, icon } = CHANNEL_PAGES[key];

    return content && canOpenChannelPage(key, channel, access)
      ? [{ key, label: intl.string(label), icon, ...content }]
      : [];
  });

  const groups: LayerPageGroup[] = [
    { key: 'channel', label: <ChannelTitle channel={channel} parent={parent} />, pages },

    {
      key: 'end',

      pages: access.canDelete
        ? [
            {
              key: 'delete',
              label: intl.string(deleteLabel),
              icon: TrashIcon,
              isDestructive: true,
              onClick: () => openDeleteChannel(channel),
            },
          ]
        : [],
    },
  ];

  return groups;
};
