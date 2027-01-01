import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BoostGemIcon, Button, Text } from 'discord-mana';
import { useEffect } from 'react';
import { boostServer } from '@/features/boosts/lib/boostServer';
import { useSubmit } from '@/features/modals';
import { useCurrentUser, useGuild, useMember } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BoosterExample } from './BoosterExample';
import styles from './BecomeBooster.module.css';

/** For members who can't use the server's boosts, but can give it one. */
export const BecomeBooster = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const user = useCurrentUser();
  const member = useMember(guildId, user?.id);
  const { submit, isPending } = useSubmit(() => boostServer(guildId));
  const isBooster = Boolean(member?.premium_since);

  useEffect(() => void client.boosts.loadSlots(), []);

  if (!guild || !user) {
    return null;
  }

  return (
    <div className={styles.section}>
      <div className={styles.card}>
        <div className={styles.text}>
          <Text variant="body-md/semibold" color="text-strong">
            {intl.string(
              isBooster
                ? t.SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_TITLE_BOOSTER
                : t.SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_TITLE_NON_BOOSTER,
            )}
          </Text>

          <Text variant="body-sm/normal">
            {intl.format(
              isBooster
                ? t.SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_DESCRIPTION_BOOSTER
                : t.SKILL_TREES_HOW_BOOSTS_WORK_MEMBER_DESCRIPTION_NON_BOOSTER,
              { onClick: () => window.open(helpArticle(HelpArticle.ServerBoosts), '_blank', 'noopener') },
            )}
          </Text>
        </div>

        {!isBooster && <BoosterExample guild={guild} />}

        <Button
          fullWidth
          icon={BoostGemIcon}
          loading={isPending}
          text={intl.string(t.PREMIUM_GUILD_PERKS_MODAL_BUTTON_SUBSCRIBE_THIS_SERVER)}
          onClick={() => void submit()}
        />
      </div>
    </div>
  );
};
