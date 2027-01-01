import type { CallStream, Channel, VoiceParticipant } from '@discord/core';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, GroupIcon, MicrophoneIcon, Text } from 'discord-mana';
import { LiveBadge } from '@/features/call';
import { SpeakerFaces } from '@/shared/components/SpeakerFaces';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  label: string;
  count: number;
  isCollapsed: boolean;
  onToggle: () => void;

  /** Their faces are shown while the section is collapsed. */
  speakers?: VoiceParticipant[];

  /** One of the screens that are shared. */
  stream?: CallStream;

  channel?: Channel;
}

/** Over the speakers and over the audience. A click hides them. */
export const SectionHeader = ({
  label,
  count,
  isCollapsed,
  onToggle,
  speakers,
  stream,
  channel,
}: SectionHeaderProps) => {
  const Icon = speakers ? MicrophoneIcon : GroupIcon;

  return (
    <Clickable className={styles.header} aria-expanded={!isCollapsed} onClick={onToggle}>
      <Icon className={styles.icon} size="custom" width={20} height={20} color="currentColor" />

      <Text className={styles.label} variant="body-md/semibold" color="text-strong">
        {label} — {count}
      </Text>

      {isCollapsed && speakers && channel && (
        <>
          <SpeakerFaces speakers={speakers} channel={channel} />
          {stream && <LiveBadge stream={stream} hasQuality={false} />}
        </>
      )}

      <ChevronSmallDownIcon
        className={clsx(styles.arrow, isCollapsed && styles.flipped)}
        size="custom"
        width={20}
        height={20}
        color="currentColor"
      />
    </Clickable>
  );
};
