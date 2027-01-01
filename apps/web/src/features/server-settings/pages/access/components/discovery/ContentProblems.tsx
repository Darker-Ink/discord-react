import type { DiscoveryRequirements } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ContentProblems.module.css';

const renderCritical = (children: ReactNode, key: string) => (
  <span key={key} className={styles.critical}>
    {children}
  </span>
);

const BannedWords = ({ channelId, words }: { channelId: string; words: string[] }) => {
  const channel = useClientStore('channels', ({ channels }) => channels[channelId]);

  return channel ? (
    <Text variant="body-sm/normal" color="text-muted">
      {`#${channel.name}: ${words.join(', ')}`}
    </Text>
  ) : null;
};

/** What the server has to change, because not everyone should see it. */
export const ContentProblems = ({ problems }: { problems: NonNullable<DiscoveryRequirements['nsfw_properties']> }) => {
  const texts = [
    problems.channels && intl.format(t.SERVER_DISCOVERY_CHANNEL_NAMES_FAILING, { channelHook: renderCritical }),
    problems.name && intl.format(t.SERVER_DISCOVERY_NAME_FAILING, { nameHook: renderCritical }),
    problems.description && intl.format(t.SERVER_DISCOVERY_DESCRIPTION_FAILING, { descriptionHook: renderCritical }),

    (problems.icon ?? problems.banner ?? problems.invite_splash ?? problems.discovery_splash) &&
      intl.string(t.GUILD_SETTINGS_DISCOVERY_CHECKLIST_ASSET_FAILING),
  ];

  return (
    <>
      {texts.map(
        (text, index) =>
          text && (
            <Text key={index} variant="body-sm/normal" color="text-muted">
              {text}
            </Text>
          ),
      )}

      <div className={styles.channels}>
        {Object.entries(problems.channels_banned_keywords ?? {}).map(([channelId, words]) => (
          <BannedWords key={channelId} channelId={channelId} words={words} />
        ))}
      </div>
    </>
  );
};
