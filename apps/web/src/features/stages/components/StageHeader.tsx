import { getStageState, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupIcon, HandRequestSpeakListIcon, HeaderBar, MicrophoneIcon, StageIcon, Text } from 'discord-mana';
import { useId } from 'react';
import { CallButton, ChatButton, useIsCallChatOpen } from '@/features/call';
import type { Stage } from '@/features/stages/hooks/useStage';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './StageHeader.module.css';

const MAX_COUNT = 99;

const RequestsButton = ({ count, onClick }: { count: number; onClick: () => void }) => {
  const maskId = useId();

  return (
    <CallButton label={intl.string(t.REQUEST_TO_SPEAK_AREA_OPEN)} tooltipPosition="bottom" onClick={onClick}>
      <span className={styles.requests}>
        <svg width={24} height={24} viewBox="0 0 24 24">
          <mask id={maskId}>
            <rect fill="white" width="100%" height="100%" />
            {count > 0 && <circle cx={20} cy={19} r={10} fill="black" />}
          </mask>

          <g mask={`url(#${maskId})`}>
            <HandRequestSpeakListIcon size="custom" width={24} height={24} color="currentColor" />
          </g>
        </svg>

        {count > 0 && (
          <Text className={styles.badge} variant="body-xs/semibold" color="none" tag="span">
            {count > MAX_COUNT ? `${MAX_COUNT}+` : count}
          </Text>
        )}
      </span>
    </CallButton>
  );
};

interface StageHeaderProps {
  channel: Channel;
  stage: Stage;

  /** Missing while the requests are open. */
  onOpenRequests?: () => void;
}

/** What a stage is about, and how many people are in it. */
export const StageHeader = ({ channel, stage, onOpenRequests }: StageHeaderProps) => {
  const name = useChannelName(channel);
  const openRequests = stage.requests.filter(({ state }) => getStageState(state) === 'requested');
  const isChatOpen = useIsCallChatOpen(channel.id);

  return (
    <HeaderBar
      transparent
      className={styles.header}
      toolbar={
        <>
          {stage.isModerator && onOpenRequests && (
            <RequestsButton count={openRequests.length} onClick={onOpenRequests} />
          )}

          {!isChatOpen && <ChatButton channelId={channel.id} />}
        </>
      }
      toolbarClassName={styles.toolbar}
    >
      <HeaderBar.Icon
        className={styles.icon}
        icon={StageIcon}
        disabled
        aria-label={intl.string(t.STAGE_CHANNEL)}
        color={stage.isLive ? 'var(--text-muted)' : undefined}
      />

      <HeaderBar.Title className={styles.name} wrapperClassName={styles.title}>
        {stage.topic ?? name}
      </HeaderBar.Title>

      <HeaderBar.Divider className={styles.divider} />

      <div className={styles.counts}>
        <MicrophoneIcon size="xs" color="currentColor" />

        <Text className={styles.count} variant="body-sm/normal" color="text-muted">
          {intl.format(t.SPEAKING_COUNT, { count: stage.speakers.length })}
        </Text>

        <GroupIcon size="xs" color="currentColor" />

        <Text className={styles.count} variant="body-sm/normal" color="text-muted">
          {intl.format(t.LISTENING_COUNT, { count: stage.audience.length })}
        </Text>
      </div>
    </HeaderBar>
  );
};
