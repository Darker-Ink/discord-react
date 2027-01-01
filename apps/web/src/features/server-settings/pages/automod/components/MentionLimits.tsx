import { intl, t } from '@discord/i18n';
import { AtIcon, ShieldAtIcon } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { changeTrigger } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import { isCommunity, type AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { MAX_MENTIONS } from '@/features/server-settings/pages/automod/lib/validateRule';
import { NumberStepper } from '@/shared/components/NumberStepper';
import styles from './MentionLimits.module.css';
import { CheckboxRow, RuleOption } from './RuleOption';

export const MentionLimits = ({ rule: { trigger_metadata: metadata } }: { rule: AutoModRule }) => {
  const isDetectingRaids = metadata.mention_raid_protection_enabled ?? false;

  return (
    <>
      <RuleOption
        icon={AtIcon}
        title={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_TRIGGER_DESCRIPTION)}
        description={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_TRIGGER_DESCRIPTION_HINT)}
        isSpacedOut
        control={
          <NumberStepper
            className={styles.limit}
            value={metadata.mention_total_limit ?? 1}
            min={1}
            max={MAX_MENTIONS}
            onChange={(limit) => changeTrigger({ mention_total_limit: limit })}
          />
        }
      />

      {isCommunity(useOpenGuild()) && (
        <CheckboxRow
          icon={ShieldAtIcon}
          title={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_RAID_DESCRIPTION)}
          description={intl.string(t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_RAID_DESCRIPTION_HINT)}
          isSpacedOut
          isChecked={isDetectingRaids}
          onToggle={() => changeTrigger({ mention_raid_protection_enabled: !isDetectingRaids })}
        />
      )}
    </>
  );
};
