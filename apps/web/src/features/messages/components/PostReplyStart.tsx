import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityPreferencesContext, Heading, LottieAnimation, Text } from 'discord-mana';
import { useContext } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useMessageContext } from '@/features/messages/hooks/useMessageContext';
import styles from './PostReplyStart.module.css';

/** It waves this often. */
const WAVES = 2;

const loadWave = () => import('@/features/messages/assets/wave.json').then(({ default: wave }) => wave);

interface PostReplyStartProps {
  post: Channel;

  /** Nobody answered yet. */
  isLast: boolean;
}

/** Below the post itself: a line before the answers, or what asks for the first one. */
export const PostReplyStart = ({ post, isLast }: PostReplyStartProps) => {
  const { viewer, channelAbilities } = useMessageContext();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isWriting = useClientStore('drafts', ({ drafts }) => Boolean(drafts[post.id]?.message?.text));

  if (!isLast) {
    return <div className={styles.line} />;
  }

  if (!channelAbilities.canSend || isWriting || post.owner_id === viewer.userId) {
    return null;
  }

  return (
    <div className={styles.invitation}>
      <LottieAnimation
        importData={loadWave}
        loop={WAVES}
        shouldAnimate={!reducedMotion.enabled}
        className={styles.wave}
      />

      <div className={styles.text}>
        <Heading variant="heading-sm/semibold">{intl.string(t.FORUM_START_THE_CONVERSATION_HEADER)}</Heading>

        <Text variant="body-sm/normal" color="text-default">
          {intl.string(t.FORUM_START_THE_CONVERSATION_DESCRIPTION)}
        </Text>
      </div>
    </div>
  );
};
