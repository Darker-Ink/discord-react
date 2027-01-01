import { Permissions, type Channel, type VoiceParticipant } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  GroupArrowDownIcon,
  HandRequestSpeakIcon,
  MicrophoneArrowRightIcon,
  MusicIcon,
  MusicSlashIcon,
} from 'discord-mana';
import { useState } from 'react';
import {
  CallMoreButton,
  CameraButton,
  MicrophoneButton,
  ShareButton,
  TraySection,
  TrayButton,
  useCall,
} from '@/features/call';
import { EventPrompts } from '@/features/events';
import type { Stage } from '@/features/stages/hooks/useStage';
import { openTopic, run } from '@/features/stages/lib/stageActions';
import { useStageMusic } from '@/features/stages/lib/stageMusic';
import { useCanShareVideo, useVideoLimit } from '@/features/voice';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';
import { LeaveStageButton } from './LeaveStageButton';
import { StagePrompt } from './StagePrompt';
import styles from './StageControls.module.css';

interface StageControlsProps {
  channel: Channel;
  stage: Stage;

  /** The screen to start the stage is shown, so there are only the buttons for music and to leave. */
  isStarting: boolean;
}

const isVoiceMuted = ({ state }: VoiceParticipant) => state.mute || state.self_mute;

const HandButton = ({ channel, stage }: { channel: Channel; stage: Stage }) => {
  const { id, guild_id: guildId = '' } = channel;
  const canAsk = usePermissions(id).can(Permissions.RequestToSpeak);
  const isRaised = stage.ownState === 'requested' || stage.ownState === 'invited';

  /** Until the server says so, the button shows what was clicked. */
  const [clicked, setClicked] = useState<{ from: boolean; to: boolean } | null>(null);
  const isShownRaised = clicked?.from === isRaised ? clicked.to : isRaised;

  const toggle = () => {
    setClicked({ from: isRaised, to: !isShownRaised });

    run(
      stage.ownState === 'invited'
        ? client.stages.declineInvite(guildId, id)
        : client.stages.setHandRaised(guildId, id, !isShownRaised),
    );
  };

  const getLabel = () => {
    if (isShownRaised) {
      return t.AUDIENCE_LOWER_HAND;
    }

    return canAsk ? t.AUDIENCE_RAISE_HAND_CTA : t.AUDIENCE_RAISE_HAND_NO_PERMISSION;
  };

  return (
    <TrayButton
      label={intl.string(getLabel())}
      icon={<HandRequestSpeakIcon size="custom" color="currentColor" />}
      color={isShownRaised ? 'green' : undefined}
      isDisabled={!canAsk && !isShownRaised}
      onClick={toggle}
    />
  );
};

/** Music for the time until someone speaks. */
const MusicButton = ({ stage }: { stage: Stage }) => {
  const isWaiting = stage.ownState !== null && !stage.isLive && stage.speakers.every(isVoiceMuted);
  const { isPlaying, toggle } = useStageMusic(isWaiting);
  const Icon = isPlaying ? MusicIcon : MusicSlashIcon;

  return (
    <TrayButton
      label={intl.string(isPlaying ? t.STAGE_MUSIC_MUTE : t.STAGE_MUSIC_UNMUTE)}
      icon={<Icon size="custom" color="currentColor" />}
      color={isPlaying ? 'green' : undefined}
      onClick={toggle}
    />
  );
};

/** The buttons under a stage. Which ones there are depends on whether the user is on it. */
export const StageControls = ({ channel, stage, isStarting }: StageControlsProps) => {
  const { id, guild_id: guildId = '' } = channel;
  const canShare = useCanShareVideo(channel);
  const { limit } = useVideoLimit(channel);
  const { focusedId } = useCall(id);
  const isSpeaker = stage.ownState === 'speaker';
  const canBeSeen = isSpeaker && limit > 0;
  const canStart = stage.isModerator && !stage.isLive;

  if (isStarting) {
    return (
      <div className={styles.controls}>
        <TraySection>
          <MusicButton stage={stage} />
        </TraySection>

        <LeaveStageButton channel={channel} stage={stage} />
      </div>
    );
  }

  return (
    <div className={styles.column}>
      {focusedId === null && (
        <div className={styles.prompts}>
          <EventPrompts channel={channel} isDismissible />
          {canStart && <StagePrompt kind="start" isHighlighted onClick={() => openTopic(channel)} />}
        </div>
      )}

      <div className={styles.controls}>
        {isSpeaker && (
          <TraySection>
            <MicrophoneButton />
            {canBeSeen && <CameraButton channel={channel} canShare={canShare} />}
          </TraySection>
        )}

        <TraySection>
          {canBeSeen && <ShareButton channel={channel} canShare={canShare} />}
          <MusicButton stage={stage} />
          {!isSpeaker && <HandButton channel={channel} stage={stage} />}

          {!isSpeaker && stage.isModerator && (
            <TrayButton
              label={intl.string(t.MODERATOR_RAISE_OWN_HAND)}
              icon={<MicrophoneArrowRightIcon size="custom" color="currentColor" />}
              onClick={() => run(client.stages.speak(guildId, id))}
            />
          )}

          {isSpeaker && (
            <TrayButton
              label={intl.string(t.MOVE_ME_TO_AUDIENCE)}
              icon={<GroupArrowDownIcon size="custom" color="currentColor" />}
              onClick={() => run(client.stages.moveToAudience(guildId, id))}
            />
          )}

          <CallMoreButton channel={channel} />
        </TraySection>

        <LeaveStageButton channel={channel} stage={stage} />
      </div>
    </div>
  );
};
