import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ArrowLargeUpIcon, BellIcon, Button, CheckmarkLargeIcon, IconButton, LinkIcon, Tooltip } from 'discord-mana';
import { useCallback, useRef } from 'react';
import { useIsStuck } from '@/features/messages/hooks/useIsStuck';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import { usePostLinkCopy } from '@/features/messages/hooks/usePostLinkCopy';
import { usePostMessage } from '@/features/messages/hooks/usePostMessage';
import { joinThread } from '@/features/threads/lib/threadActions';
import { useWidth } from '@/shared/hooks/useWidth';
import { client } from '@/shared/lib/client';
import styles from './PostActions.module.css';
import { PostReactions } from './PostReactions';

/** What the buttons need, and how wide a reaction is. */
const BUTTONS_WIDTH = 280;
const REACTION_WIDTH = 58;

/** Until the width is known. */
const REACTIONS_AT_FIRST = 3;

const FollowButton = ({ post: { id, member } }: { post: Channel }) => (
  <Tooltip text={intl.string(t.FORUM_FOLLOW_TOOLTIP)}>
    <Button
      size="sm"
      variant="secondary"
      icon={member ? CheckmarkLargeIcon : BellIcon}
      text={intl.string(member ? t.FORUM_FOLLOWING_POST : t.FOLLOW)}
      onClick={() => void (member ? client.threads.leave(id) : joinThread(id))}
    />
  </Tooltip>
);

const LinkButton = ({ post }: { post: Channel }) => {
  const { isCopied, copyLink } = usePostLinkCopy(post);

  return (
    <Tooltip text={intl.string(t.COPY_LINK)}>
      {isCopied ? (
        <Button
          size="sm"
          variant="secondary"
          icon={CheckmarkLargeIcon}
          text={intl.string(t.COPIED)}
          onClick={copyLink}
        />
      ) : (
        <IconButton
          size="sm"
          variant="secondary"
          icon={LinkIcon}
          aria-label={intl.string(t.COPY_LINK)}
          onClick={copyLink}
        />
      )}
    </Tooltip>
  );
};

interface PostActionsProps {
  post: Channel;

  /** The first message isn't loaded, so it's at the top and not below it. */
  isDetached?: boolean;
}

/** The reactions and buttons of a post. They're below its first message, and stay in view after that. */
export const PostActions = ({ post, isDetached = false }: PostActionsProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { jumpTo, channelAbilities } = useMessageContext();
  const message = usePostMessage(post);
  const isStuck = useIsStuck(ref);
  const isHeader = isDetached || isStuck;
  const { ref: widthRef, width } = useWidth();

  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      ref.current = element;

      return widthRef(element);
    },
    [widthRef],
  );

  return (
    <div ref={attach} className={clsx(styles.actions, isHeader && styles.header)}>
      {message && (
        <PostReactions
          post={post}
          message={message}
          max={width ? Math.floor((width - BUTTONS_WIDTH) / REACTION_WIDTH) : REACTIONS_AT_FIRST}
        />
      )}

      <div className={styles.buttons}>
        {channelAbilities.canJoinThreads && <FollowButton post={post} />}
        <LinkButton post={post} />

        {isHeader && (
          <Tooltip text={intl.string(t.JUMP_TO_TOP)}>
            <IconButton
              size="sm"
              variant="secondary"
              icon={ArrowLargeUpIcon}
              aria-label={intl.string(t.JUMP_TO_TOP)}
              onClick={() => jumpTo(post.id, { isInstant: true })}
            />
          </Tooltip>
        )}
      </div>
    </div>
  );
};
