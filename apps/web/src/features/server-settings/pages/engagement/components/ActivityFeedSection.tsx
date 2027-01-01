import { ClientGuildFeature, hasGuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { FieldSet, Switch } from 'discord-mana';
import {
  engagementDraft,
  type EngagementValues,
} from '@/features/server-settings/pages/engagement/lib/engagementValues';
import type { EngagementSectionProps } from '@/features/server-settings/pages/engagement/lib/sectionProps';
import { useClientStore } from '@/shared/hooks/useClientStore';

const { ActivityFeedOn, ActivityFeedOff } = ClientGuildFeature;

/** Above this it's off until someone turns it on. */
const LARGE_SERVER = 10_000;

export const ActivityFeedSection = ({ guild, values, disabled }: EngagementSectionProps) => {
  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[guild.id]?.total) ?? guild.member_count;
  const isOn = hasGuildFeature(values, ActivityFeedOn);
  const isOff = hasGuildFeature(values, ActivityFeedOff);

  const change = (next: boolean) => {
    const others = (values.features as string[]).filter((name) => name !== ActivityFeedOn && name !== ActivityFeedOff);

    engagementDraft.change({
      features: [...others, next ? ActivityFeedOn : ActivityFeedOff] as EngagementValues['features'],
    });
  };

  return (
    <FieldSet label={intl.string(t.FORM_LABEL_ACTIVITY_FEED)} description={intl.string(t.FORM_HELP_ACTIVITY_FEED)}>
      <Switch
        label={intl.string(t.FORM_ACTIVITY_FEED_TOGGLE)}
        checked={isOn || isOff ? isOn : memberCount < LARGE_SERVER}
        disabled={disabled}
        onChange={change}
      />
    </FieldSet>
  );
};
