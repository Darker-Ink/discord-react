import { Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import { CallLights } from '@/features/call';
import { EventPrompts, openCreateEvent } from '@/features/events';
import { useStage } from '@/features/stages/hooks/useStage';
import { describeWaiting } from '@/features/stages/lib/describeSpeakers';
import { openTopic } from '@/features/stages/lib/stageActions';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { StagePrompt } from './StagePrompt';
import { SpeakerFaces } from '@/shared/components/SpeakerFaces';
import styles from './StageStartScreen.module.css';

interface StageStartScreenProps {
  channel: Channel;

  /** Goes in without making it live. */
  onContinue: () => void;
}

/** What a moderator sees first of a stage that didn't start yet. */
export const StageStartScreen = ({ channel, onContinue }: StageStartScreenProps) => {
  const { id, guild_id: guildId = '' } = channel;
  const { speakers, audience } = useStage(channel);
  const canCreateEvent = usePermissions(id).can(Permissions.CreateEvents);
  const waiting = [...speakers, ...audience];

  return (
    <div className={styles.screen}>
      <CallLights />

      <div className={styles.content}>
        <div className={styles.titles}>
          <Heading variant="heading-xxl/medium">{intl.string(t.STAGE_START_PROMPT_TITLE_MODERATOR)}</Heading>

          <Text className={styles.subtitle} variant="heading-lg/medium" tag="div">
            {intl.string(t.STAGE_START_PROMPT_SUBTITLE)}
          </Text>
        </div>

        <EventPrompts channel={channel} className={styles.card} />
        <StagePrompt className={styles.card} kind="start" onClick={() => openTopic(channel)} />
        {canCreateEvent && <StagePrompt className={styles.card} kind="plan" onClick={() => openCreateEvent(guildId)} />}
        <StagePrompt className={styles.card} kind="continue" onClick={onContinue} />

        <div className={styles.waiting}>
          {waiting.length > 0 && (
            <>
              <SpeakerFaces speakers={waiting} channel={channel} size={16} />

              <Text variant="body-sm/normal" color="text-default">
                {describeWaiting(waiting.map(({ name }) => name))}
              </Text>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
