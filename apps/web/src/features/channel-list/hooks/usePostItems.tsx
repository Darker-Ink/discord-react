import {
  findMessage,
  isActiveThread,
  isPinnedPost,
  MaxCount,
  Permissions,
  type Channel,
  type ForumTag,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Emoji, MenuCheckboxItem, MenuItem } from 'discord-mana';
import { openDeleteChannel } from '@/features/channels';
import { channelModals } from '@/features/channels/modals';
import { toggleItem } from '@/features/forums/lib/toggleItem';
import { useUsableTags } from '@/features/forums/hooks/useUsableTags';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

const renderTagIcon = ({ emoji_id: id, emoji_name: name }: ForumTag) => {
  return id || name ? <Emoji emojiId={id} emojiName={name} alt="" /> : undefined;
};

const usePinnedPostId = (forumId: string | null | undefined, guildId: string) => {
  return useClientStore('channels', ({ byGuild }) => {
    return Object.values(byGuild[guildId] ?? {}).find(
      (channel) => channel.parent_id === forumId && isActiveThread(channel) && isPinnedPost(channel),
    )?.id;
  });
};

/** What menus have for posts in forums and not for other threads. */
export const usePostItems = (post: Channel) => {
  const { id, owner_id: ownerId, guild_id: guildId = '', parent_id: forumId, thread_metadata: metadata } = post;
  const isPost = useIsPost(post);
  const forum = useChannel(forumId);
  const usableTags = useUsableTags(forum ?? post);
  const pinnedId = usePinnedPostId(forumId, guildId);
  const isModerator = usePermissions(id).can(Permissions.ManageThreads);
  const isOwner = useCurrentUser()?.id === ownerId;
  const isPinned = isPinnedPost(post);
  const hasReplies = useClientStore('messagePreviews', ({ counts }) => (counts[id] ?? 0) > 0);

  const hasMessage = useClientStore('messagePreviews', ({ first }) => Boolean(first[id]));
  const hasLoadedMessage = useClientStore('messages', ({ histories }) => Boolean(findMessage(histories[id], id)));

  if (!isPost) {
    return { remove: null, pin: null, tags: null };
  }

  const canEditTags = isModerator || (isOwner && !metadata?.locked);
  const tagIds = (post.applied_tags ?? []).filter((tagId) => forum?.available_tags?.some((tag) => tag.id === tagId));
  const isFull = tagIds.length >= MaxCount.PostTags;

  const canDelete = isModerator || (isOwner && !hasReplies);

  // Once others have replied, only the message itself can go.
  const canDeleteMessage = isOwner && !canDelete && (hasMessage || hasLoadedMessage);

  const pin = () => void client.threads.pinPost(id);

  return {
    remove: (canDelete || canDeleteMessage) && (
      <MenuItem
        id="delete"
        label={intl.string(canDelete ? t.DELETE_FORUM_POST : t.DELETE_MESSAGE)}
        color="danger"
        action={() => void openDeleteChannel(post)}
      />
    ),

    pin: isModerator && (
      <MenuItem
        id="pin"
        label={intl.string(isPinned ? t.UNPIN_POST : t.PIN_POST)}
        action={() => {
          if (isPinned) {
            void client.threads.unpinPost(id);
          } else if (pinnedId) {
            void channelModals.replacePinnedPost.open({ onConfirm: pin });
          } else {
            pin();
          }
        }}
      />
    ),

    tags: canEditTags && usableTags.length > 0 && (
      <MenuItem id="tags" label={intl.string(t.FORUM_TAG_POST_EDIT)}>
        {usableTags.map((tag) => {
          const isApplied = tagIds.includes(tag.id);

          return (
            <MenuCheckboxItem
              key={tag.id}
              id={`tag-${tag.id}`}
              label={tag.name}
              leftIcon={renderTagIcon(tag)}
              checked={isApplied}
              disabled={isFull && !isApplied}
              action={() => void client.threads.edit(id, { applied_tags: toggleItem(tagIds, tag.id) })}
            />
          );
        })}
      </MenuItem>
    ),
  };
};
