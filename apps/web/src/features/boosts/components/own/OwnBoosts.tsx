import { HelpArticle, NitroType } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading, Spinner, Text } from 'discord-mana';
import { useEffect } from 'react';
import gem from '@/features/boosts/assets/boost-gem-small.svg';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BoostedServer } from './BoostedServer';
import { BoosterPerks } from './BoosterPerks';
import { BoostQuestions } from './BoostQuestions';
import { FreeBoosts } from './FreeBoosts';
import { LevelTable } from './LevelTable';
import { NitroBoostsBanner } from './NitroBoostsBanner';
import styles from './OwnBoosts.module.css';
import { SuggestedServers } from './SuggestedServers';

/** The user's boosts, by the servers that they're in. */
export const OwnBoosts = () => {
  const { value: slots, error } = useClientStore('boosts', (state) => state.slots);

  const hasNitro = useClientStore('currentUser', ({ user }) => user?.premium_type === NitroType.Nitro);
  const article = { helpdeskArticle: helpArticle(HelpArticle.ServerBoosts) };

  useEffect(() => void client.boosts.loadSlots({ force: true }), []);

  if (!slots && !error) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const byServer = Object.entries(
    Object.groupBy(slots ?? [], ({ premium_guild_subscription: boost }) => boost?.guild_id ?? ''),
  );

  const free = byServer.find(([guildId]) => !guildId)?.[1] ?? [];

  return (
    <div>
      <div className={styles.intro}>
        <div className={styles.title}>
          <img width={15} height={24} src={gem} alt="" />
          <Heading variant="heading-xl/medium">{intl.string(t.SKILL_TREES_BOOST_HEADER)}</Heading>
        </div>

        <Text variant="body-sm/normal" color="text-muted">
          {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_DESCRIPTION, article)}
        </Text>
      </div>

      {!hasNitro && <NitroBoostsBanner />}

      <div className={styles.sections}>
        {byServer.length > 0 && (
          <div className={styles.boosts}>
            <div className={styles.heading}>
              <Heading variant="heading-sm/semibold">
                {intl.string(t.GUILD_BOOSTING_USER_SETTINGS_SUBTITLE_ACTIVE_BOOSTS)}
              </Heading>

              <Text variant="body-sm/normal" color="text-muted">
                {intl.format(t.GUILD_BOOSTING_USER_SETTINGS_ACTIVE_BOOSTS_DESCRIPTION, article)}
              </Text>
            </div>

            {byServer.length > (free.length > 0 ? 1 : 0) && (
              <div className={styles.servers}>
                {byServer.map(
                  ([guildId, used = []]) => guildId && <BoostedServer key={guildId} guildId={guildId} slots={used} />,
                )}
              </div>
            )}

            {free.length > 0 && <FreeBoosts slots={free} />}
          </div>
        )}

        <SuggestedServers />
        <LevelTable />
        <BoosterPerks />
        <BoostQuestions />
      </div>
    </div>
  );
};
