import { isNsfwGuild, type Channel, type SpaceGate } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, Stack, Text } from 'discord-mana';
import { useGuild } from '@/shared/hooks/useEntities';
import { agreeToNsfw } from '@/shared/lib/nsfwAgreements';
import { useAgePrompt } from '@/features/age-checks/hooks/useAgePrompt';
import { getGateTexts } from '@/features/age-checks/lib/gateTexts';
import { leaveSpace } from '@/features/age-checks/lib/leaveSpace';
import { ageCheckModals } from '@/features/age-checks/modals';
import styles from './SpaceGateScreen.module.css';

interface SpaceGateScreenProps {
  channel: Channel;
  gate: NonNullable<SpaceGate>;
}

/** In place of the messages of an age-restricted channel, until the user may see them and wants to. */
export const SpaceGateScreen = ({ channel, gate }: SpaceGateScreenProps) => {
  const { guild_id: guildId = '' } = channel;
  const { title, description, actionText } = getGateTexts(gate, isNsfwGuild(useGuild(guildId)));

  useAgePrompt(channel, gate);

  return (
    <div className={styles.screen}>
      <Stack gap={16} align="center">
        <Stack gap={8} align="center">
          <Heading className={styles.title} variant="heading-xl/semibold">
            {title}
          </Heading>

          <Text className={styles.description} variant="body-md/medium" color="text-subtle">
            {description}
          </Text>
        </Stack>

        <Stack direction="horizontal" justify="center" gap={16}>
          <Button variant="secondary" text={intl.string(t.GO_BACK)} onClick={() => leaveSpace(guildId)} />

          {actionText && (
            <Button
              variant="primary"
              text={actionText}
              onClick={() => (gate === 'ageCheck' ? void ageCheckModals.ageCheck.open() : agreeToNsfw(guildId))}
            />
          )}
        </Stack>
      </Stack>
    </div>
  );
};
