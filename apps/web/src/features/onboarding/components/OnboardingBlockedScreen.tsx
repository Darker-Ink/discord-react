import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { onboardMember } from '@/features/onboarding/lib/onboardMember';
import { getChannelPath } from '@/shared/lib/routes';
import { Backdrop } from './Backdrop';
import styles from './OnboardingBlockedScreen.module.css';

interface OnboardingBlockedScreenProps {
  guild: Guild;
  channelId: string;
}

/** In place of a channel while the questions aren't answered, like when they didn't load. */
export const OnboardingBlockedScreen = ({ guild, channelId }: OnboardingBlockedScreenProps) => {
  const start = async () => {
    if ((await onboardMember(guild.id, { isRetry: true })) === 'completed') {
      navigate(getChannelPath(guild.id, channelId));
    }
  };

  return (
    <Backdrop guild={guild} className={styles.screen}>
      <div className={styles.content}>
        <div className={styles.text}>
          <Heading variant="heading-xxl/medium" color="text-overlay-light">
            {intl.string(t.ONBOARDING_ERROR_PAGE_HEADER)}
          </Heading>

          <Text variant="body-lg/normal" color="text-overlay-light">
            {intl.string(t.ONBOARDING_ERROR_PAGE_TEXT_REFRESH)}
          </Text>
        </div>

        <Button variant="overlay-primary" text={intl.string(t.START_ONBOARDING)} onClick={() => void start()} />
      </div>
    </Backdrop>
  );
};
